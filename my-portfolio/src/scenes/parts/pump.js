// Small end-suction centrifugal pump: volute casing, impeller, impeller nut,
// mechanical seal, back cover, shaft and eight cover bolts. Shared by the
// reverse engineering scene and the construction drawings sheet, so both
// draw the same part in the same finish. Dimensions in millimetres:
//
//   shaft axis 132 above the casing's foot (port centre height)
//   suction: axial, flange Ø165 x 16, 4 x Ø18 on a 125 PCD, bore Ø50
//   discharge: vertical, flange Ø150 x 16, 4 x Ø18 on a 110 PCD, bore Ø40,
//     flange face 282 above the foot
//   volute: 48 wide, outer radius 88 at the tongue growing to 112
//   impeller: Ø120, semi-open, six backward-curved vanes; bore Ø20
//   shaft: Ø24 through the seal and cover, Ø20 under the impeller
//   back cover: Ø236 flange, 8 x M10 bolts on a 212 PCD
//
// Geometry is built with the shaft axis on the x axis (suction towards +x,
// discharge towards +y). pumpAssembly() lifts every part to the axis height,
// so the casing's foot stands on y = 0. Builders take THREE as an argument so
// this file does not pull in a second copy of three.

import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { METAL, EDGE_INK, metal } from "../finish";

export const PUMP = {
  axisHeight: 132,
  // Volute
  width: 48, // axial, x from -24 to +24
  voluteInner: 62,
  voluteTongue: 88,
  voluteEnd: 112,
  voluteChamfer: 7,
  // Casing back flange (the cover bolts to it)
  flange: 118, // radius
  flangeBack: -32,
  // Suction
  suctionNozzle: 32, // outer radius
  suctionBore: 25,
  suctionFlange: 82.5, // radius: Ø165
  suctionPcd: 125,
  suctionFace: 80, // x of the flange face
  flangeThickness: 16,
  holes: 18,
  // Discharge: centred on the volute's passage at its end
  dischargeZ: 87,
  dischargeNozzle: 24,
  dischargeBore: 20,
  dischargeFlange: 75, // radius: Ø150
  dischargePcd: 110,
  dischargeFace: 150, // above the axis
  // Impeller
  impeller: 60, // radius: Ø120
  hub: 18,
  vanes: 6,
  vaneThickness: 3,
  shroudBack: -22,
  shroudFront: -17,
  vaneFront: 2,
  hubBack: -24,
  hubFront: 16,
  // Shaft
  shaftBack: -100,
  shaft: 12, // radius at the seal and cover: Ø24
  seat: 10, // radius under the impeller: Ø20
  thread: 8,
  shaftFront: 28,
  // Impeller nut (hex)
  nutAcrossFlats: 20,
  nutBack: 16.1,
  nutFront: 28,
  // Back cover
  coverFront: -24.5, // spigot face, inside the casing
  coverFlangeFront: -32.1,
  coverFlangeBack: -44,
  coverBoss: 36,
  coverBack: -68,
  chamber: 24, // seal chamber radius
  chamberBottom: -56,
  coverBore: 13,
  // Bolts: M10, hex head 16 across flats, 7 high, on a 212 PCD
  boltPcd: 212,
  boltCount: 8,
  boltAcrossFlats: 16,
  boltHead: 7,
  boltShank: 5,
  boltTip: -22,
  // Mechanical seal: rotating unit and stationary seat
  sealInner: 12.6,
  sealOuter: 21,
  seatOuter: 23.5,
  // Gap left between parts that sit on each other, so touching faces never
  // share a plane and flicker.
  gap: 0.1,
};

const SEGMENTS = 96;

// mergeGeometries needs every piece to carry the same attributes: all are
// made non-indexed, with position and normal only.
function merge(pieces) {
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
function seamSegments(flats) {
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
function mergeWithSeams(pieces) {
  const flats = pieces.map((g) => {
    const flat = g.index ? g.toNonIndexed() : g;
    if (flat.attributes.uv) flat.deleteAttribute("uv");
    return flat;
  });
  const merged = mergeGeometries(flats);
  merged.userData.seams = seamSegments(flats);
  return merged;
}

// Turned part about the x axis, from a profile of (r, x) runs. One lathe per
// straight run so corners stay sharp. LatheGeometry turns about y; rotating
// by -90° about z maps its y onto x.
function lathe(THREE, runs) {
  const pieces = runs.map(([a, b]) =>
    new THREE.LatheGeometry(
      [new THREE.Vector2(a[0], a[1]), new THREE.Vector2(b[0], b[1])],
      SEGMENTS
    )
      .toNonIndexed()
      .rotateZ(-Math.PI / 2)
  );
  return merge(pieces);
}

// A closed profile as runs, point to point.
const loop = (points) =>
  points.map((p, i) => [p, points[(i + 1) % points.length]]);

function circlePath(THREE, x, y, radius) {
  const path = new THREE.Path();
  path.absarc(x, y, radius, 0, Math.PI * 2, true);
  return path;
}

// Round flange with a bore and bolt holes, extruded along +z of its shape.
function flangePlate(THREE, radius, bore, pcd, holes, count, thickness) {
  const shape = new THREE.Shape();
  shape.absarc(0, 0, radius, 0, Math.PI * 2, false);
  shape.holes.push(circlePath(THREE, 0, 0, bore));
  for (let i = 0; i < count; i++) {
    const a = (Math.PI / count) * (2 * i + 1);
    shape.holes.push(
      circlePath(THREE, (pcd / 2) * Math.cos(a), (pcd / 2) * Math.sin(a), holes / 2)
    );
  }
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
    curveSegments: 32,
  });
  geometry.clearGroups();
  return geometry;
}

// Hex prism along the x axis, from x0 to x1. Flat-shaded.
function hexAlongX(THREE, acrossFlats, x0, x1) {
  const corner = acrossFlats / Math.sqrt(3);
  const g = new THREE.CylinderGeometry(corner, corner, x1 - x0, 6)
    .toNonIndexed()
    .rotateZ(-Math.PI / 2)
    .translate((x0 + x1) / 2, 0, 0);
  g.deleteAttribute("normal");
  g.computeVertexNormals();
  return g;
}

// Volute outer radius at angle phi (0 at the tongue, 2π at the throat).
export const voluteRadius = (phi) =>
  PUMP.voluteTongue + (PUMP.voluteEnd - PUMP.voluteTongue) * (phi / (Math.PI * 2));

// The volute: a chamfered box section swept round the axis with a growing
// outer radius. Angle phi runs from the +z side (axis height) upwards, so
// the passage ends heading straight up into the discharge nozzle.
// Position of (radial rho, axial a) at phi: (a, rho sin phi, rho cos phi).
function voluteGeometry(THREE) {
  const P = PUMP;
  const w = P.width / 2;
  const c = P.voluteChamfer;
  const ri = P.voluteInner;
  const N = 160;
  const start = 0.35; // tongue: the passage starts inside the nozzle's foot
  const section = (ro) => [
    [ri, -w],
    [ro - c, -w],
    [ro, -w + c],
    [ro, w - c],
    [ro - c, w],
    [ri, w],
  ];
  const at = ([rho, a], phi) => [a, rho * Math.sin(phi), rho * Math.cos(phi)];
  const angle = (i) => start + ((Math.PI * 2 - start) * i) / N;
  const sections = Array.from({ length: N + 1 }, (_, i) =>
    section(voluteRadius(angle(i))).map((point) => at(point, angle(i)))
  );
  // One indexed strip per face of the section, so normals are smooth along
  // the sweep and the chamfer corners stay sharp.
  const pieces = [];
  for (let k = 0; k < sections[0].length - 1; k++) {
    const positions = [];
    const index = [];
    sections.forEach((s, i) => {
      positions.push(...s[k], ...s[k + 1]);
      if (i < N) {
        const a = 2 * i;
        index.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
    });
    const strip = new THREE.BufferGeometry();
    strip.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
    strip.setIndex(index);
    strip.computeVertexNormals();
    pieces.push(strip);
  }
  // End caps.
  const caps = [];
  [0, N].forEach((i) => {
    const s = sections[i];
    for (let k = 1; k < s.length - 1; k++) {
      if (i) caps.push(...s[0], ...s[k], ...s[k + 1]);
      else caps.push(...s[0], ...s[k + 1], ...s[k]);
    }
  });
  const cap = new THREE.BufferGeometry();
  cap.setAttribute("position", new THREE.Float32BufferAttribute(caps, 3));
  cap.computeVertexNormals();
  pieces.push(cap);
  return merge(pieces);
}

export function pumpCasingGeometry(THREE) {
  const P = PUMP;
  const w = P.width / 2;
  const H = P.axisHeight;
  const parts = [voluteGeometry(THREE)];

  // Back flange: an annulus the cover's spigot locates in.
  parts.push(
    lathe(
      THREE,
      loop([
        [P.voluteInner, -w],
        [P.flange, -w],
        [P.flange, P.flangeBack],
        [P.voluteInner, P.flangeBack],
      ])
    )
  );

  // Front wall and suction nozzle, up to the flange.
  const flangeBack = P.suctionFace - P.flangeThickness;
  parts.push(
    lathe(THREE, [
      [[P.voluteInner + 2, w], [P.suctionNozzle + 4, w]],
      [[P.suctionNozzle + 4, w], [P.suctionNozzle, w + 4]],
      [[P.suctionNozzle, w + 4], [P.suctionNozzle, flangeBack]],
      [[P.suctionBore, flangeBack], [P.suctionBore, w - 8]], // flange plate carries the bore wall beyond flangeBack
      [[P.suctionBore, w - 8], [P.voluteInner + 2, w - 8]],
    ])
  );
  // Suction flange: shape in (z, y), extruded along x.
  parts.push(
    flangePlate(THREE, P.suctionFlange, P.suctionBore, P.suctionPcd, P.holes, 4, P.flangeThickness)
      .rotateY(Math.PI / 2)
      .translate(flangeBack, 0, 0)
  );

  // Discharge nozzle (turned about a vertical axis) and flange.
  const dischargeBack = P.dischargeFace - P.flangeThickness;
  const nozzle = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 40),
      new THREE.Vector2(P.dischargeBore, 40),
      new THREE.Vector2(P.dischargeBore, dischargeBack), // the flange plate carries the bore wall from here
    ],
    SEGMENTS
  ).toNonIndexed();
  const outer = new THREE.LatheGeometry(
    [new THREE.Vector2(P.dischargeNozzle, 0), new THREE.Vector2(P.dischargeNozzle, dischargeBack)],
    SEGMENTS
  ).toNonIndexed();
  [nozzle, outer].forEach((g) => {
    g.translate(0, 0, P.dischargeZ);
    parts.push(g);
  });
  parts.push(
    flangePlate(THREE, P.dischargeFlange, P.dischargeBore, P.dischargePcd, P.holes, 4, P.flangeThickness)
      .rotateX(-Math.PI / 2)
      .translate(0, dischargeBack, P.dischargeZ)
  );

  // Foot: a web down from the volute onto a slotted base plate.
  const box = (sx, sy, sz, x, y, z) => {
    const g = new THREE.BoxGeometry(sx, sy, sz).toNonIndexed();
    g.translate(x, y, z);
    return g;
  };
  const footTop = -96;
  parts.push(box(40, H + footTop, 34, 0, (-H + footTop) / 2, 0));
  parts.push(box(64, 12, 170, 0, -H + 6, 0));

  return mergeWithSeams(parts);
}

// Impeller: hub, back shroud and six backward-curved vanes. The vanes are
// logarithmic spirals swept back 110° from root to tip.
export function pumpImpellerGeometry(THREE) {
  const P = PUMP;
  const parts = [];
  parts.push(
    lathe(
      THREE,
      loop([
        [P.seat + P.gap, P.hubBack],
        [P.hub, P.hubBack],
        [P.hub, P.hubFront - 6],
        [P.hub - 5, P.hubFront],
        [P.seat + P.gap, P.hubFront],
      ])
    )
  );
  parts.push(
    lathe(
      THREE,
      loop([
        [P.hub - 0.5, P.shroudBack],
        [P.impeller, P.shroudBack + 1.5],
        [P.impeller, P.shroudFront],
        [P.hub - 0.5, P.shroudFront - 1],
      ])
    )
  );
  const root = P.hub + 1;
  const tip = P.impeller - 0.5;
  const sweep = 110 * (Math.PI / 180);
  const k = sweep / Math.log(tip / root);
  const steps = 28;
  const half = P.vaneThickness / 2;
  for (let v = 0; v < P.vanes; v++) {
    const base = (v * Math.PI * 2) / P.vanes;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const r = root * Math.pow(tip / root, i / steps);
      const psi = base - k * Math.log(r / root);
      const point = new THREE.Vector2(r * Math.cos(psi), r * Math.sin(psi));
      // Normal to the spiral, in the plane.
      const dr = new THREE.Vector2(Math.cos(psi), Math.sin(psi));
      const dpsi = new THREE.Vector2(-Math.sin(psi), Math.cos(psi));
      const tangent = dr.clone().addScaledVector(dpsi, -k).normalize();
      const normal = new THREE.Vector2(-tangent.y, tangent.x);
      left.push(point.clone().addScaledVector(normal, half));
      right.push(point.clone().addScaledVector(normal, -half));
    }
    const shape = new THREE.Shape([...left, ...right.reverse()]);
    const vane = new THREE.ExtrudeGeometry(shape, {
      depth: P.vaneFront - P.shroudFront + 0.5,
      bevelEnabled: false,
    });
    vane.clearGroups();
    // Shape (u, v) is (z, y) seen from the suction side; extrusion along x.
    vane.rotateY(Math.PI / 2).scale(1, 1, -1);
    vane.translate(P.shroudFront - 0.5, 0, 0);
    // scale(-1) flips the winding: rebuild so faces point outwards.
    const flipped = vane;
    const pos = flipped.attributes.position;
    for (let i = 0; i < pos.count; i += 3) {
      const x = pos.getX(i + 1);
      const y = pos.getY(i + 1);
      const z = pos.getZ(i + 1);
      pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
      pos.setXYZ(i + 2, x, y, z);
    }
    flipped.deleteAttribute("normal");
    flipped.computeVertexNormals();
    parts.push(flipped);
  }
  return mergeWithSeams(parts);
}

function stripUv(g) {
  if (g.attributes.uv) g.deleteAttribute("uv");
  return g;
}

export function pumpShaftGeometry(THREE) {
  const P = PUMP;
  const c = 1;
  return lathe(THREE, [
    [[0, P.shaftFront], [P.thread - c, P.shaftFront]],
    [[P.thread - c, P.shaftFront], [P.thread, P.shaftFront - c]],
    [[P.thread, P.shaftFront - c], [P.thread, P.hubFront]],
    [[P.thread, P.hubFront], [P.seat, P.hubFront]],
    [[P.seat, P.hubFront], [P.seat, P.hubBack]],
    [[P.seat, P.hubBack], [P.shaft, P.hubBack]],
    [[P.shaft, P.hubBack], [P.shaft, -76]],
    [[P.shaft, -76], [P.shaft - 1, -76]],
    [[P.shaft - 1, -76], [P.shaft - 1, P.shaftBack + c]],
    [[P.shaft - 1, P.shaftBack + c], [P.shaft - 1 - c, P.shaftBack]],
    [[P.shaft - 1 - c, P.shaftBack], [0, P.shaftBack]],
  ]);
}

export function pumpNutGeometry(THREE) {
  const P = PUMP;
  return stripUv(hexAlongX(THREE, P.nutAcrossFlats, P.nutBack, P.nutFront));
}

export function pumpCoverGeometry(THREE) {
  const P = PUMP;
  const spigot = P.voluteInner - 0.5;
  const c = 1.5;
  return lathe(
    THREE,
    loop([
      [P.chamber, P.coverFront],
      [spigot, P.coverFront],
      [spigot, P.coverFlangeFront],
      [P.flange, P.coverFlangeFront],
      [P.flange, P.coverFlangeBack + c],
      [P.flange - c, P.coverFlangeBack],
      [P.coverBoss, P.coverFlangeBack],
      [P.coverBoss, P.coverBack + c],
      [P.coverBoss - c, P.coverBack],
      [P.coverBore, P.coverBack],
      [P.coverBore, P.chamberBottom],
      [P.chamber, P.chamberBottom],
    ])
  );
}

// Mechanical seal: the rotating unit (a grooved sleeve) on the shaft, and
// the stationary seat in the bottom of the cover's chamber.
export function pumpSealGeometry(THREE) {
  const P = PUMP;
  const r = P.sealInner;
  const R = P.sealOuter;
  const rotating = lathe(
    THREE,
    loop([
      [r, -34],
      [R, -34],
      [R, -38],
      [R - 2.5, -38],
      [R - 2.5, -41],
      [R, -41],
      [R, -46],
      [r, -46],
    ])
  );
  const seat = lathe(
    THREE,
    loop([
      [r + 0.4, -47],
      [P.seatOuter, -47],
      [P.seatOuter, P.chamberBottom + P.gap],
      [r + 0.4, P.chamberBottom + P.gap],
    ])
  );
  return mergeWithSeams([rotating, seat]);
}

// One bolt, head towards -x, on the axis; place it at its hole.
export function pumpBoltGeometry(THREE) {
  const P = PUMP;
  const head = hexAlongX(
    THREE,
    P.boltAcrossFlats,
    P.coverFlangeBack - P.gap - P.boltHead,
    P.coverFlangeBack - P.gap
  );
  const shank = new THREE.CylinderGeometry(P.boltShank, P.boltShank, P.boltTip - P.coverFlangeBack, 20, 1, true)
    .toNonIndexed()
    .rotateZ(-Math.PI / 2)
    .translate((P.boltTip + P.coverFlangeBack) / 2, 0, 0);
  return mergeWithSeams([head, shank]);
}

// Bolt hole centres in the cover's plane, as (y, z) about the axis.
export const boltCentres = () =>
  Array.from({ length: PUMP.boltCount }, (_, i) => {
    const a = (Math.PI / PUMP.boltCount) * (2 * i + 1);
    return [(PUMP.boltPcd / 2) * Math.sin(a), (PUMP.boltPcd / 2) * Math.cos(a)];
  });

// Every part's geometry, built once. Uv attributes removed throughout so
// pieces merge and the scenes treat them alike.
export function pumpGeometries(THREE) {
  const strip = (g) => stripUv(g.index ? g.toNonIndexed() : g);
  return {
    casing: strip(pumpCasingGeometry(THREE)),
    impeller: strip(pumpImpellerGeometry(THREE)),
    nut: strip(pumpNutGeometry(THREE)),
    seal: strip(pumpSealGeometry(THREE)),
    cover: strip(pumpCoverGeometry(THREE)),
    bolt: strip(pumpBoltGeometry(THREE)),
    shaft: strip(pumpShaftGeometry(THREE)),
  };
}

// Finish shared by every scene that shows the pump: cast-iron grey for the
// physical part, near-black edge lines, and for the finished model one metal
// grade per part (see ../finish.js), light to dark by what each part is.
export const PUMP_FINISH = {
  iron: METAL.iron,
  silver: METAL.silver,
  edge: EDGE_INK,
  parts: {
    casing: METAL.cast,
    impeller: METAL.bright,
    nut: METAL.black,
    seal: METAL.steel,
    cover: METAL.satin,
    bolts: METAL.dark,
    shaft: METAL.dark,
  },
};

// One house-finish material per part, for pumpAssembly(). options are passed
// to every material (transparent, for a scene that fades the model in).
export const pumpMaterials = (THREE, options = {}) =>
  Object.fromEntries(
    Object.entries(PUMP_FINISH.parts).map(([name, colour]) => [
      name,
      metal(THREE, colour, options),
    ])
  );

// Part names in assembly order along the axis, suction end first. `bolts`
// is a group of eight meshes; the rest are single meshes.
export const PUMP_PARTS = ["casing", "nut", "impeller", "seal", "cover", "bolts", "shaft"];

// The assembled pump, foot on y = 0. Each part sits at its assembled place
// with position.x = 0, so an explode only has to move position.x.
// material: one material, or { part: material } per part name.
// edgeMaterial (optional): a line material; sharp edges (> 30 degrees between
// faces) are drawn as child lines of each mesh, as SolidWorks "shaded with
// edges" does. Give the face material a polygonOffset so lines sit clear of it.
export function pumpAssembly(THREE, geometries, material, edgeMaterial) {
  const H = PUMP.axisHeight;
  const edgeCache = new Map();
  const withEdges = (mesh) => {
    if (!edgeMaterial) return mesh;
    if (!edgeCache.has(mesh.geometry)) {
      const edges = new THREE.EdgesGeometry(mesh.geometry, 30);
      const seams = mesh.geometry.userData.seams;
      if (seams && seams.length) {
        const joined = new Float32Array(edges.attributes.position.array.length + seams.length);
        joined.set(edges.attributes.position.array);
        joined.set(seams, edges.attributes.position.array.length);
        edges.setAttribute("position", new THREE.BufferAttribute(joined, 3));
      }
      edgeCache.set(mesh.geometry, edges);
    }
    mesh.add(new THREE.LineSegments(edgeCache.get(mesh.geometry), edgeMaterial));
    return mesh;
  };
  const pick = (name) =>
    material.isMaterial ? material : material[name];
  const parts = {};
  ["casing", "impeller", "nut", "seal", "cover", "shaft"].forEach((name) => {
    const mesh = withEdges(new THREE.Mesh(geometries[name], pick(name)));
    mesh.position.y = H;
    parts[name] = mesh;
  });
  const bolts = new THREE.Group();
  bolts.position.y = H;
  boltCentres().forEach(([y, z], i) => {
    const bolt = withEdges(new THREE.Mesh(geometries.bolt, pick("bolts")));
    bolt.position.set(0, y, z);
    // Turn each head a little differently, as real bolts sit.
    bolt.rotation.x = ((i * 17) % 60) * (Math.PI / 180);
    bolts.add(bolt);
  });
  parts.bolts = bolts;
  const group = new THREE.Group();
  PUMP_PARTS.forEach((name) => group.add(parts[name]));
  return { group, parts };
}
