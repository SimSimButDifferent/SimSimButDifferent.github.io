// Five-bend sheet-metal chassis for the CAD file conversion scene: a base,
// four side flanges and a return lip on the front flange. The front flange
// carries a connector cut-out, the back flange a row of vent slots, and the
// base and side flanges their fixing holes. Each flange turns about its bend
// line from folded (1) to flat (0); the bends keep their neutral length as
// they open, so the flat state is the true flat pattern.
//
// Every piece is built once in its own frame and placed by a matrix for the
// current folds, so unfolding only rebuilds the five bend strips. Pieces are
// plain arrays (positions, normals, edge segments), so the scene can cut
// them at a gate's plane each frame without three.js geometry overheads.
//
// Body frame, millimetres: x along the chassis (the direction of travel),
// y up, z from the back flange (negative) to the front flange (positive).

export const T = 2; // sheet thickness
export const LENGTH = 96; // outside, along x
export const DEPTH = 70; // outside, along z
export const HEIGHT = 24; // side flanges, outside, from the underside
export const RETURN = 8; // front return lip, outside
// Bends: inside radius one thickness, K-factor 0.44. Each flat is shorter
// than its outside dimension by the set-back, R + T, at every bend it meets.
export const BEND_R = T;
export const K_FACTOR = 0.44;
export const SETBACK = BEND_R + T;
export const BEND_ALLOWANCE = (Math.PI / 2) * (BEND_R + K_FACTOR * T);
// Base flat: between the tangent lines of its four bends.
export const A = LENGTH / 2 - SETBACK; // half length
export const B = DEPTH / 2 - SETBACK; // half depth
const SIDE_FLAT = HEIGHT - SETBACK; // back, left and right flanges
const FRONT_FLAT = HEIGHT - 2 * SETBACK; // the front flange bends twice
const RETURN_FLAT = RETURN - SETBACK;
const BEND_STEPS = 10;

// Extent of the flat pattern, for framing and the laser trace.
export const FLAT = {
  x: A + BEND_ALLOWANCE + SIDE_FLAT,
  front: B + 2 * BEND_ALLOWANCE + FRONT_FLAT + RETURN_FLAT,
  back: -(B + BEND_ALLOWANCE + SIDE_FLAT),
};

// Cut-outs, in a plate's own (u, s): u along its bend line, s away from it.
const hole = (u, s, r) => ({ kind: "hole", u, s, r });
// Rounded rectangle, w across, h along s, corner radius r.
const slot = (u, s, w, h, r) => ({ kind: "slot", u, s, w, h, r });

const BASE_CUTS = [
  hole(-34, -22, 2.5),
  hole(34, -22, 2.5),
  hole(-34, 22, 2.5),
  hole(34, 22, 2.5),
];
// Front flange: a connector cut-out between two fixing holes, and a hole for
// an indicator.
const FRONT_CUTS = [
  slot(-10, FRONT_FLAT / 2, 22, 9, 1.5),
  hole(-27, FRONT_FLAT / 2, 1.6),
  hole(7, FRONT_FLAT / 2, 1.6),
  hole(26, FRONT_FLAT / 2, 2.5),
];
// Back flange: six vent slots.
const BACK_CUTS = [-25, -15, -5, 5, 15, 25].map((u) =>
  slot(u, SIDE_FLAT / 2 + 1, 4, 12, 2)
);
const END_CUTS = [hole(-18, SIDE_FLAT / 2 + 1, 2), hole(18, SIDE_FLAT / 2 + 1, 2)];

// Outline of a cut-out as points round it, in (u, s).
function cutPoints(cut, steps = 24) {
  if (cut.kind === "hole") {
    return Array.from({ length: steps }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      return [cut.u + cut.r * Math.cos(a), cut.s + cut.r * Math.sin(a)];
    });
  }
  const { u, s, w, h, r } = cut;
  const hx = w / 2 - r;
  const hy = h / 2 - r;
  const corners = [
    [u + hx, s + hy, 0],
    [u - hx, s + hy, 1],
    [u - hx, s - hy, 2],
    [u + hx, s - hy, 3],
  ];
  const per = 4;
  return corners.flatMap(([cx, cy, q]) =>
    Array.from({ length: per + 1 }, (_, i) => {
      const a = (q + i / per) * (Math.PI / 2);
      return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    })
  );
}

export function createChassis(THREE) {
  // ---- Pieces in their own frames --------------------------------------

  // Plate on y = 0..T, u along x, s along +z from s0 to s1.
  function plate(u0, u1, s0, s1, cuts) {
    const shape = new THREE.Shape();
    shape.moveTo(u0, s0);
    shape.lineTo(u1, s0);
    shape.lineTo(u1, s1);
    shape.lineTo(u0, s1);
    shape.closePath();
    cuts.forEach((cut) => {
      const pts = cutPoints(cut).reverse();
      const path = new THREE.Path();
      path.moveTo(...pts[0]);
      pts.slice(1).forEach((p) => path.lineTo(...p));
      path.closePath();
      shape.holes.push(path);
    });
    const geometry = new THREE.ExtrudeGeometry(shape, {
      depth: T,
      bevelEnabled: false,
      curveSegments: 4,
    });
    // (u, s, d) -> (u, T - d, s): thickness up, s along +z.
    geometry.rotateX(Math.PI / 2);
    geometry.translate(0, T, 0);
    const edges = new THREE.EdgesGeometry(geometry, 25);
    const piece = {
      positions: geometry.attributes.position.array.slice(),
      normals: geometry.attributes.normal.array.slice(),
      edges: edges.attributes.position.array.slice(),
      cuts,
    };
    geometry.dispose();
    edges.dispose();
    return piece;
  }

  // Inside radius of a bend at `angle`, keeping the neutral length.
  const radiusAt = (angle) =>
    angle > 1e-4 ? BEND_ALLOWANCE / angle - K_FACTOR * T : Infinity;
  // Point on a bend in its frame: the strip starts at z = 0 on the parent's
  // tangent line and turns up (towards +y) through `angle`. rho runs from the
  // inside face (rho = 0 flat, r curved) to the outside.
  function bendPoint(angle, u, outside, phi) {
    const r = radiusAt(angle);
    if (!Number.isFinite(r)) return [u, outside ? 0 : T, phi * BEND_ALLOWANCE];
    const rho = outside ? r + T : r;
    const a = phi * angle;
    return [u, T + r - rho * Math.cos(a), rho * Math.sin(a)];
  }

  // Bend strip, u0..u1 wide, at `angle`. Rebuilt whenever the angle changes.
  function bend(u0, u1, angle) {
    const positions = [];
    const normals = [];
    const at = (u, outside, i) => bendPoint(angle, u, outside, i / BEND_STEPS);
    const tri = (a, b, c) => {
      positions.push(...a, ...b, ...c);
      // Flat normals: the strip is 10 facets round a 90° turn at most.
      const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const ac = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
      const n = [
        ab[1] * ac[2] - ab[2] * ac[1],
        ab[2] * ac[0] - ab[0] * ac[2],
        ab[0] * ac[1] - ab[1] * ac[0],
      ];
      const l = Math.hypot(...n) || 1;
      for (let k = 0; k < 3; k++) normals.push(n[0] / l, n[1] / l, n[2] / l);
    };
    const quad = (a, b, c, d) => {
      tri(a, b, c);
      tri(a, c, d);
    };
    for (let i = 0; i < BEND_STEPS; i++) {
      quad(at(u0, false, i), at(u1, false, i), at(u1, false, i + 1), at(u0, false, i + 1));
      quad(at(u0, true, i), at(u0, true, i + 1), at(u1, true, i + 1), at(u1, true, i));
      quad(at(u0, false, i), at(u0, false, i + 1), at(u0, true, i + 1), at(u0, true, i));
      quad(at(u1, false, i), at(u1, true, i), at(u1, true, i + 1), at(u1, false, i + 1));
    }
    // Edges: the four long edges are tangent to the plates (no line); the
    // ends' arcs are sharp edges.
    const edges = [];
    [u0, u1].forEach((u) =>
      [false, true].forEach((outside) => {
        for (let i = 0; i < BEND_STEPS; i++) {
          edges.push(...at(u, outside, i), ...at(u, outside, i + 1));
        }
      })
    );
    return { positions, normals, edges };
  }

  // Frame at the end of a bend, turned with it: a flange drawn with its
  // underside on this frame's origin carries on from the bend.
  function bendEnd(angle) {
    const [, y, z] = bendPoint(angle, 0, true, 1);
    return new THREE.Matrix4()
      .makeTranslation(0, y, z)
      .multiply(new THREE.Matrix4().makeRotationX(-angle));
  }

  // An edge frame on the base: origin on the base edge's midpoint at the
  // underside, z out of the base, x along the edge, y up.
  const edgeFrame = (x, z, turn) =>
    new THREE.Matrix4()
      .makeTranslation(x, 0, z)
      .multiply(new THREE.Matrix4().makeRotationY(turn));

  // The five flanges, each with its bend. `fold` names which fold drives it.
  const FLANGES = [
    {
      name: "front",
      frame: () => edgeFrame(0, B, 0),
      half: A,
      piece: plate(-A, A, 0, FRONT_FLAT, FRONT_CUTS),
      flat: FRONT_FLAT,
      fold: "sides",
    },
    {
      name: "back",
      frame: () => edgeFrame(0, -B, Math.PI),
      half: A,
      piece: plate(-A, A, 0, SIDE_FLAT, BACK_CUTS),
      flat: SIDE_FLAT,
      fold: "sides",
    },
    {
      name: "right",
      frame: () => edgeFrame(A, 0, Math.PI / 2),
      half: B,
      piece: plate(-B, B, 0, SIDE_FLAT, END_CUTS),
      flat: SIDE_FLAT,
      fold: "sides",
    },
    {
      name: "left",
      frame: () => edgeFrame(-A, 0, -Math.PI / 2),
      half: B,
      piece: plate(-B, B, 0, SIDE_FLAT, END_CUTS),
      flat: SIDE_FLAT,
      fold: "sides",
    },
  ];
  // The return lip, on the front flange's top edge, turning inwards.
  const RETURN_PIECE = plate(-A, A, 0, RETURN_FLAT, []);
  // The base: built with s along -z so its holes read in (x, z).
  const BASE_PIECE = plate(-A, A, -B, B, BASE_CUTS);

  const HALF_PI = Math.PI / 2;

  // Every piece for the given folds (1 folded, 0 flat), placed in the body
  // frame: [{ piece, matrix, part }]. part is "back" for the back flange (the
  // face the STEP export drops), "main" for everything else.
  function layout({ sides, ret }) {
    const sideAngle = sides * HALF_PI;
    const retAngle = ret * HALF_PI;
    const placed = [{ piece: BASE_PIECE, matrix: new THREE.Matrix4(), part: "main" }];
    const frames = {};
    FLANGES.forEach((f) => {
      const frame = f.frame();
      placed.push({ piece: bend(-f.half, f.half, sideAngle), matrix: frame, part: "main" });
      const flange = frame.clone().multiply(bendEnd(sideAngle));
      frames[f.name] = flange;
      placed.push({ piece: f.piece, matrix: flange, part: f.name === "back" ? "back" : "main" });
    });
    const lipBend = frames.front
      .clone()
      .multiply(new THREE.Matrix4().makeTranslation(0, 0, FRONT_FLAT));
    placed.push({ piece: bend(-A, A, retAngle), matrix: lipBend, part: "main" });
    placed.push({
      piece: RETURN_PIECE,
      matrix: lipBend.clone().multiply(bendEnd(retAngle)),
      part: "main",
    });
    return { placed, frames };
  }

  // ---- Flat pattern line-work ------------------------------------------
  // Fixed: the flat state never changes. White cut edges (the outside and
  // every cut-out) and dashed cyan bend lines, on the top face.
  function flatPattern() {
    const { placed, frames } = layout({ sides: 0, ret: 0 });
    const v = new THREE.Vector3();
    const top = (matrix, u, s) => v.set(u, T, s).applyMatrix4(matrix).clone();
    const cuts = [];
    placed.forEach(({ piece, matrix }) => {
      (piece.cuts || []).forEach((cut) => {
        const pts = cutPoints(cut, 32).map(([u, s]) => top(matrix, u, s));
        pts.forEach((p, i) => cuts.push(p, pts[(i + 1) % pts.length]));
      });
    });
    // Outside of the cross, starting at the front lip's right-hand corner and
    // running clockwise seen from above, so the laser follows the DXF gate
    // (which crosses from +x to -x).
    const at = (x, z) => new THREE.Vector3(x, T, z);
    const perimeter = [
      at(A, FLAT.front),
      at(A, B),
      at(FLAT.x, B),
      at(FLAT.x, -B),
      at(A, -B),
      at(A, FLAT.back),
      at(-A, FLAT.back),
      at(-A, -B),
      at(-FLAT.x, -B),
      at(-FLAT.x, B),
      at(-A, B),
      at(-A, FLAT.front),
      at(A, FLAT.front),
    ];
    perimeter.forEach((p, i) => {
      if (i) cuts.push(perimeter[i - 1], p);
    });
    // Bend lines: the middle of each bend strip.
    const bends = [];
    const mid = (matrix, half, z) => [
      top(matrix, -half, z),
      top(matrix, half, z),
    ];
    FLANGES.forEach((f) => bends.push(...mid(f.frame(), f.half, BEND_ALLOWANCE / 2)));
    bends.push(
      ...mid(
        frames.front.clone().multiply(new THREE.Matrix4().makeTranslation(0, 0, FRONT_FLAT)),
        A,
        BEND_ALLOWANCE / 2
      )
    );
    return { cuts, bends, perimeter };
  }

  // Outer face of the folded back flange, as a box in the body frame:
  // { x0, x1, y0, y1, z }. For the missing-face outline.
  function backFace() {
    const { frames } = layout({ sides: 1, ret: 1 });
    const m = frames.back;
    const p0 = new THREE.Vector3(-A, 0, 0).applyMatrix4(m);
    const p1 = new THREE.Vector3(A, 0, SIDE_FLAT).applyMatrix4(m);
    return {
      x0: Math.min(p0.x, p1.x),
      x1: Math.max(p0.x, p1.x),
      y0: Math.min(p0.y, p1.y),
      y1: Math.max(p0.y, p1.y),
      z: p0.z - 0.3,
    };
  }

  return { layout, flatPattern, backFace };
}

// ---- Cutting at a gate --------------------------------------------------
// Keep the part of a set of placed pieces with x < cut (x > cut when `keep`
// is "above"), in the body frame. Returns flat arrays for a mesh (positions,
// normals) and for its edge lines: the pieces' own sharp edges, plus the line
// where the cut plane meets each face, so a cut reads as an edge.
export function cutPieces(placed, cut) {
  const positions = [];
  const normals = [];
  const edges = [];
  const put = (m, arr, i, out, w) => {
    const e = m.elements;
    const x = arr[i];
    const y = arr[i + 1];
    const z = arr[i + 2];
    out[0] = e[0] * x + e[4] * y + e[8] * z + w * e[12];
    out[1] = e[1] * x + e[5] * y + e[9] * z + w * e[13];
    out[2] = e[2] * x + e[6] * y + e[10] * z + w * e[14];
    return out;
  };
  const lerp3 = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];

  placed.forEach(({ piece, matrix }) => {
    const pos = piece.positions;
    const nor = piece.normals;
    for (let i = 0; i < pos.length; i += 9) {
      const v = [0, 1, 2].map((k) => put(matrix, pos, i + k * 3, [0, 0, 0], 1));
      const n = [0, 1, 2].map((k) => put(matrix, nor, i + k * 3, [0, 0, 0], 0));
      const inside = v.map((q) => q[0] < cut);
      const count = inside.filter(Boolean).length;
      if (count === 3) {
        v.forEach((q, k) => {
          positions.push(...q);
          normals.push(...n[k]);
        });
        continue;
      }
      if (count === 0) continue;
      // Clip the triangle to x < cut (Sutherland-Hodgman, one plane).
      const poly = [];
      const polyN = [];
      const hits = [];
      for (let k = 0; k < 3; k++) {
        const a = v[k];
        const b = v[(k + 1) % 3];
        const ia = inside[k];
        const ib = inside[(k + 1) % 3];
        if (ia) {
          poly.push(a);
          polyN.push(n[k]);
        }
        if (ia !== ib) {
          const t = (cut - a[0]) / (b[0] - a[0]);
          const q = lerp3(a, b, t);
          poly.push(q);
          polyN.push(lerp3(n[k], n[(k + 1) % 3], t));
          hits.push(q);
        }
      }
      for (let k = 1; k + 1 < poly.length; k++) {
        [0, k, k + 1].forEach((j) => {
          positions.push(...poly[j]);
          normals.push(...polyN[j]);
        });
      }
      if (hits.length === 2) edges.push(...hits[0], ...hits[1]);
    }
    const e = piece.edges;
    for (let i = 0; i < e.length; i += 6) {
      const a = put(matrix, e, i, [0, 0, 0], 1);
      const b = put(matrix, e, i + 3, [0, 0, 0], 1);
      const ia = a[0] < cut;
      const ib = b[0] < cut;
      if (ia && ib) edges.push(...a, ...b);
      else if (ia || ib) {
        const q = lerp3(a, b, (cut - a[0]) / (b[0] - a[0]));
        edges.push(...(ia ? a : b), ...q);
      }
    }
  });
  return { positions, normals, edges };
}

// Line-work (pairs of points) kept where x > cut, for the flat pattern that
// the DXF gate leaves behind it.
export function segmentsAbove(points, cut) {
  const out = [];
  for (let i = 0; i < points.length; i += 2) {
    const a = points[i];
    const b = points[i + 1];
    const ia = a.x > cut;
    const ib = b.x > cut;
    if (ia && ib) out.push(a, b);
    else if (ia || ib) {
      const q = a.clone().lerp(b, (cut - a.x) / (b.x - a.x));
      out.push(ia ? a : b, q);
    }
  }
  return out;
}
