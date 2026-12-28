// The 3D model finish shared by every scene: shaded with edges, in metal
// greys (see DESIGN_SYSTEM.md §0, "3D model finish"). Models read as
// engineering parts, as in SolidWorks "shaded with edges": cool greys from
// light to dark by what each part would be made of, near-black lines on the
// sharp edges. Cyan stays reserved for construction geometry.
//
// Takes THREE as an argument so this file does not pull in a second copy.

import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

// Grades, lightest first. Pick by what the part is, not by position, so the
// same kind of part reads the same on every page.
export const METAL = {
  bright: 0xd5d9de, // machined stainless: impellers, turned and ground faces
  silver: 0xc9ced4, // brushed silver: machined bodies and plates
  cast: 0xa9afb7, // cast housings and casings, finished
  satin: 0x9ca2aa, // cast or bead-blasted: covers, secondary castings
  steel: 0x878d95, // seals, bushes, mid-tone hardware
  dark: 0x6b7179, // ground steel: shafts, pins, studs, bolts
  black: 0x4f545b, // black oxide: nuts, small fasteners
  coated: 0x24272c, // black powder coat: too dark for a navy page, do not use on it
  iron: 0x7b8088, // raw cast iron: a physical part before it is modelled
};

export const EDGE_INK = 0x0b0d10;

// Sharp edges: more than this angle (degrees) between faces gets a line.
export const EDGE_ANGLE = 30;

// A face material in the house finish. Low metalness: the stage has no
// environment map, and higher values render near-black. A little emissive of
// the same colour keeps faces turned from the key light from going flat.
// Double-sided, since code-built discs and flanges are often open shells.
// polygonOffset keeps the edge lines clear of the faces.
export function metal(THREE, colour, options = {}) {
  return new THREE.MeshStandardMaterial({
    color: colour,
    roughness: 0.38,
    metalness: 0.3,
    emissive: colour,
    emissiveIntensity: 0.1,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    ...options,
  });
}

// The edge line material to pair with metal().
export function edgeInk(THREE, options = {}) {
  return new THREE.LineBasicMaterial({ color: EDGE_INK, ...options });
}

// Plastic in the same greys: for moulded parts (the smoke alarm). Matt, no
// metalness, a little less self-light than metal.
export function plastic(THREE, colour, options = {}) {
  return metal(THREE, colour, {
    roughness: 0.6,
    metalness: 0,
    emissiveIntensity: 0.08,
    ...options,
  });
}

// Edge line geometry for a mesh geometry: sharp edges (more than `angle`
// degrees between faces) plus any crossing curves mergeWithSeams() recorded.
export function edgeGeometry(THREE, geometry, angle = EDGE_ANGLE) {
  // A placeholder geometry (filled in later) has no edges yet.
  if (!geometry.attributes.position) return new THREE.BufferGeometry();
  const edges = new THREE.EdgesGeometry(geometry, angle);
  const seams = geometry.userData.seams;
  if (seams && seams.length) {
    const own = edges.attributes.position.array;
    const joined = new Float32Array(own.length + seams.length);
    joined.set(own);
    joined.set(seams, own.length);
    edges.setAttribute("position", new THREE.BufferAttribute(joined, 3));
  }
  return edges;
}

// Sharp edges of a mesh as a child line set named "edges", as SolidWorks
// "shaded with edges" draws them, so they follow the mesh through any move.
// Pass a Map as `cache` to share edge geometry between meshes that share a
// geometry. Returns the mesh.
export function withEdges(THREE, mesh, material, { angle = EDGE_ANGLE, cache } = {}) {
  let geometry;
  if (cache) {
    if (!cache.has(mesh.geometry)) cache.set(mesh.geometry, edgeGeometry(THREE, mesh.geometry, angle));
    geometry = cache.get(mesh.geometry);
  } else {
    geometry = edgeGeometry(THREE, mesh.geometry, angle);
  }
  const lines = new THREE.LineSegments(geometry, material);
  lines.name = "edges";
  mesh.add(lines);
  return mesh;
}

// Rebuild a mesh's edge lines after its geometry has changed (parts rebuilt
// from a driving value). Disposes the old edge geometry.
export function refreshEdges(THREE, mesh, angle = EDGE_ANGLE) {
  const lines = mesh.getObjectByName("edges");
  if (!lines) return;
  lines.geometry.dispose();
  lines.geometry = edgeGeometry(THREE, mesh.geometry, angle);
}

// The story's "finish" step: a part goes from raw, matt cast iron to its
// metal grade as t runs 0 -> 1. Colour, self-light, roughness and metalness
// all move together. Fade the part's edge lines with the same t.
const RAW = { roughness: 0.75, metalness: 0.1, emissive: 0 };
const _from = { r: 0, g: 0, b: 0 };
export function finishAt(material, grade, t, finished = {}) {
  const k = Math.min(Math.max(t, 0), 1);
  const to = {
    roughness: finished.roughness ?? 0.38,
    metalness: finished.metalness ?? 0.3,
    emissive: finished.emissiveIntensity ?? 0.1,
  };
  material.color.setHex(METAL.iron);
  _from.r = material.color.r;
  _from.g = material.color.g;
  _from.b = material.color.b;
  material.color.setHex(grade);
  material.color.setRGB(
    _from.r + (material.color.r - _from.r) * k,
    _from.g + (material.color.g - _from.g) * k,
    _from.b + (material.color.b - _from.b) * k
  );
  material.emissive.copy(material.color);
  material.emissiveIntensity = RAW.emissive + (to.emissive - RAW.emissive) * k;
  material.roughness = RAW.roughness + (to.roughness - RAW.roughness) * k;
  material.metalness = RAW.metalness + (to.metalness - RAW.metalness) * k;
}

// mergeGeometries needs every piece to carry the same attributes: all are
// made non-indexed, with position and normal only.
export function merge(pieces) {
  return mergeGeometries(
    pieces.map((g) => {
      const flat = g.index ? g.toNonIndexed() : g;
      if (flat.attributes.uv) flat.deleteAttribute("uv");
      return flat;
    })
  );
}

// Where separate bodies overlap (nozzle through volute, vane into hub) the
// merged mesh has no vertices along the crossing, so no edge is found there.
// seamSegments() intersects every pair of pieces triangle by triangle and
// returns the crossing curves as line segments (flat xyz pairs). Coplanar
// contacts are skipped; their rims are ordinary edges already.
export function seamSegments(flats) {
  const EPS = 1e-4;
  const tris = flats.map((g) => {
    const pos = g.attributes.position.array;
    const out = [];
    for (let i = 0; i < pos.length; i += 9) {
      const t = pos.slice(i, i + 9);
      out.push({
        v: t,
        min: [Math.min(t[0], t[3], t[6]), Math.min(t[1], t[4], t[7]), Math.min(t[2], t[5], t[8])],
        max: [Math.max(t[0], t[3], t[6]), Math.max(t[1], t[4], t[7]), Math.max(t[2], t[5], t[8])],
      });
    }
    return out;
  });
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const cross = (a, b) => [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const out = [];
  const pt = (v, i) => [v[3 * i], v[3 * i + 1], v[3 * i + 2]];
  const intersect = (A, B) => {
    const a0 = pt(A.v, 0);
    const a1 = pt(A.v, 1);
    const a2 = pt(A.v, 2);
    const n = cross(sub(a1, a0), sub(a2, a0));
    const len = Math.hypot(...n);
    if (len < 1e-9) return;
    n[0] /= len;
    n[1] /= len;
    n[2] /= len;
    const b = [pt(B.v, 0), pt(B.v, 1), pt(B.v, 2)];
    const d = b.map((q) => dot(n, sub(q, a0)));
    if (d.every((x) => Math.abs(x) <= EPS)) return;
    const hits = [];
    for (let i = 0; i < 3; i++) {
      const j = (i + 1) % 3;
      if (Math.abs(d[i]) <= EPS) hits.push(b[i]);
      else if ((d[i] > EPS && d[j] < -EPS) || (d[i] < -EPS && d[j] > EPS)) {
        const t = d[i] / (d[i] - d[j]);
        hits.push([
          b[i][0] + (b[j][0] - b[i][0]) * t,
          b[i][1] + (b[j][1] - b[i][1]) * t,
          b[i][2] + (b[j][2] - b[i][2]) * t,
        ]);
      }
    }
    if (hits.length !== 2) return;
    let [p, q] = hits;
    // Clip the segment to triangle A.
    const corners = [a0, a1, a2];
    for (let i = 0; i < 3; i++) {
      const e0 = corners[i];
      const e1 = corners[(i + 1) % 3];
      const inward = cross(n, sub(e1, e0));
      const sp = dot(inward, sub(p, e0));
      const sq = dot(inward, sub(q, e0));
      if (sp < 0 && sq < 0) return;
      if (sp < 0 || sq < 0) {
        const t = sp / (sp - sq);
        const x = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
        if (sp < 0) p = x;
        else q = x;
      }
    }
    if (Math.hypot(...sub(p, q)) > 1e-3) out.push(...p, ...q);
  };
  for (let i = 0; i < tris.length; i++) {
    for (let j = i + 1; j < tris.length; j++) {
      tris[i].forEach((A) => {
        tris[j].forEach((B) => {
          for (let k = 0; k < 3; k++) {
            if (A.min[k] > B.max[k] || B.min[k] > A.max[k]) return;
          }
          intersect(A, B);
        });
      });
    }
  }
  return new Float32Array(out);
}

// merge() for parts that overlap: also records where they cross.
export function mergeWithSeams(pieces) {
  const flats = pieces.map((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    if (flat.attributes.uv) flat.deleteAttribute("uv");
    return flat;
  });
  const merged = mergeGeometries(flats);
  merged.userData.seams = seamSegments(flats);
  return merged;
}

