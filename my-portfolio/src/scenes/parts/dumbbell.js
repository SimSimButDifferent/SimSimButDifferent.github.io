// Generic hex dumbbell for the SolidWorks design scene: a knurled handle, two
// collars and two hexagonal heads, one solid steel body. Not any client's
// product. Dimensions in millimetres, axis on x, centred on x = 0:
//
//   handle: Ø32 x 130, knurled over the middle 90
//   collars: Ø44 x 12 each side, 1.5 chamfer on the handle side
//   heads: hexagonal, across flats F, length 0.75 F, 5 fillet on the outer end
//
// Driving value: the mass, in kg. The bar (handle and collars) is fixed, so
// each head carries half of what is left, and its size follows:
//
//   head mass = (mass - bar mass) / 2
//   head volume = (sqrt(3) / 2) F^2 x 0.75 F    (hex area x length)
//   F = cbrt(head mass / (steel density x 0.75 x sqrt(3) / 2))
//
// With steel at 7.85 g/cm³ that gives F ≈ 96, 111 and 123 at 10, 15 and
// 20 kg (the fillet and the handle running into the heads are ignored).
//
// Builders take THREE as an argument so this file does not pull in a second
// copy of three. Geometry is rebuilt from (mass, sweep, cut, fillet), so the
// scene can play the revolve, the hex cut and the fillet as features.

export const DUMBBELL = {
  handleR: 16,
  handleHalf: 65, // handle runs x = -65 to 65
  knurlHalf: 45,
  collarR: 22,
  collarEnd: 77, // collars x = 65 to 77; heads start at 77
  chamfer: 1.5,
  lengthRatio: 0.75, // head length / across flats
  fillet: 5,
  steel: 7.85e-6, // kg per mm³
};

const D = DUMBBELL;
const TAU = Math.PI * 2;
const RAD = Math.PI / 180;

export const BAR_MASS =
  D.steel *
  Math.PI *
  (D.handleR ** 2 * 2 * D.handleHalf + 2 * D.collarR ** 2 * (D.collarEnd - D.handleHalf));

// Head size for a mass in kg: across flats F, corner radius (the round head
// before the flats are cut), length and the overall length.
export function headFor(mass) {
  const headMass = Math.max(mass - BAR_MASS, 0.5) / 2;
  const F = Math.cbrt(headMass / (D.steel * D.lengthRatio * (Math.sqrt(3) / 2)));
  const length = D.lengthRatio * F;
  return {
    F,
    corner: F / Math.sqrt(3),
    length,
    end: D.collarEnd + length,
    overall: 2 * (D.collarEnd + length),
  };
}

// ---- Turned and prismatic surfaces -------------------------------------
// A body of revolution whose section is round (sides 1) or a polygon (hex),
// built side by side so normals split at the polygon's corners. `sweep`
// (0 to 1) cuts the revolve short, starting from the sketch plane (angle
// 180°: the half profile lies on the -z side), as SolidWorks previews it.
const START = Math.PI;
const SEGS = 8; // segments per hex side; a round section gets 6 x SEGS

// Angles for each side, clipped to the revolve so far.
function sideAngles(sides, base, sweep) {
  const span = TAU / sides;
  const segs = sides === 1 ? 6 * SEGS : SEGS;
  const from = START;
  const to = START + TAU * sweep;
  const out = [];
  for (let k = 0; k < sides; k++) {
    for (const shift of [-TAU, 0, TAU]) {
      const a = base + k * span + shift;
      const b = a + span;
      const lo = Math.max(a, from);
      const hi = Math.min(b, to);
      if (hi - lo < 1e-6) continue;
      const angles = [];
      const n = Math.max(1, Math.ceil(((hi - lo) / span) * segs));
      for (let j = 0; j <= n; j++) angles.push(lo + ((hi - lo) * j) / n);
      out.push(angles);
    }
  }
  return out;
}

// rings: [{ x, s }] along the strip; radius(θ) * s gives the section.
function strip(positions, rings, angles, radius) {
  const at = (ring, a) => {
    const r = radius(a) * ring.s;
    return [ring.x, r * Math.sin(a), r * Math.cos(a)];
  };
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < angles.length - 1; j++) {
      const p00 = at(rings[i], angles[j]);
      const p01 = at(rings[i], angles[j + 1]);
      const p10 = at(rings[i + 1], angles[j]);
      const p11 = at(rings[i + 1], angles[j + 1]);
      positions.push(...p00, ...p10, ...p11, ...p00, ...p11, ...p01);
    }
  }
}

// Flat face across the axis at x: from inner(θ) out to outer(θ).
function face(positions, x, angles, outer, inner) {
  for (let j = 0; j < angles.length - 1; j++) {
    const [a, b] = [angles[j], angles[j + 1]];
    const pt = (r, t) => [x, r * Math.sin(t), r * Math.cos(t)];
    const oa = pt(outer(a), a);
    const ob = pt(outer(b), b);
    const ia = pt(inner(a), a);
    const ib = pt(inner(b), b);
    positions.push(...ia, ...oa, ...ob, ...ia, ...ob, ...ib);
  }
}

function toGeometry(THREE, positions) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  smoothNormals(THREE, g);
  return g;
}

// Smooth normals inside a surface, sharp at creases: each corner's normal
// averages only the faces meeting there within 35° of its own face, so a
// round section shades smooth and a hex corner or a face edge stays crisp
// (EdgesGeometry finds the same creases for the edge lines).
function smoothNormals(THREE, g) {
  const pos = g.attributes.position.array;
  const count = pos.length / 9;
  const faceN = [];
  const v = (i) => new THREE.Vector3(pos[3 * i], pos[3 * i + 1], pos[3 * i + 2]);
  for (let f = 0; f < count; f++) {
    const a = v(3 * f);
    const b = v(3 * f + 1);
    const c = v(3 * f + 2);
    const n = new THREE.Vector3().subVectors(c, b).cross(new THREE.Vector3().subVectors(a, b));
    faceN.push(n.lengthSq() > 1e-12 ? n.normalize() : null);
  }
  const key = (i) =>
    `${Math.round(pos[3 * i] * 1e3)},${Math.round(pos[3 * i + 1] * 1e3)},${Math.round(pos[3 * i + 2] * 1e3)}`;
  const byVertex = new Map();
  for (let i = 0; i < count * 3; i++) {
    const k = key(i);
    if (!byVertex.has(k)) byVertex.set(k, []);
    byVertex.get(k).push(Math.floor(i / 3));
  }
  const normals = new Float32Array(pos.length);
  const limit = Math.cos(35 * RAD);
  for (let i = 0; i < count * 3; i++) {
    const own = faceN[Math.floor(i / 3)];
    const sum = new THREE.Vector3();
    if (own) {
      byVertex.get(key(i)).forEach((f) => {
        const n = faceN[f];
        if (n && n.dot(own) > limit) sum.add(n);
      });
      sum.normalize();
    }
    normals.set([sum.x, sum.y, sum.z], 3 * i);
  }
  g.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
}

// ---- Parts --------------------------------------------------------------
const round = (r) => () => r;

// Handle: open tube from collar to collar (its ends sit inside the collars).
export function handleGeometry(THREE, sweep = 1) {
  const positions = [];
  sideAngles(1, 0, sweep).forEach((angles) =>
    strip(positions, [{ x: -D.handleHalf, s: 1 }, { x: D.handleHalf, s: 1 }], angles, round(D.handleR))
  );
  return toGeometry(THREE, positions);
}

// Right-hand collar, x = 65 to 77. The left one is the same part turned 180°.
export function collarGeometry(THREE, sweep = 1) {
  const positions = [];
  const x0 = D.handleHalf;
  const x1 = D.collarEnd;
  const c = D.chamfer;
  const R = D.collarR;
  sideAngles(1, 0, sweep).forEach((angles) => {
    strip(positions, [{ x: x0, s: (R - c) / R }, { x: x0 + c, s: 1 }], angles, round(R));
    strip(positions, [{ x: x0 + c, s: 1 }, { x: x1, s: 1 }], angles, round(R));
    face(positions, x0, angles, round(R - c), round(D.handleR));
  });
  return toGeometry(THREE, positions);
}

// Head section at angle a: round (corner radius) at cut 0, hexagonal at 1,
// with one flat underneath so the dumbbell rests on it.
const hexRadius = (F, cut) => (a) => {
  const corner = F / Math.sqrt(3);
  const n = Math.PI / 2 + (Math.PI / 3) * Math.round((a - Math.PI / 2) / (Math.PI / 3));
  const flat = F / 2 / Math.cos(a - n);
  return corner + (flat - corner) * cut;
};

// Right-hand head. cut: 0 round (as revolved) to 1 hexagonal. fillet: radius
// on the outer end's edge, 0 for a sharp edge.
export function headGeometry(THREE, mass, { sweep = 1, cut = 1, fillet = D.fillet } = {}) {
  const { F, end } = headFor(mass);
  const x0 = D.collarEnd;
  const radius = hexRadius(F, cut);
  const sides = cut > 0 ? 6 : 1;
  const base = cut > 0 ? Math.PI / 3 : 0; // hex sides run between corners at 60° + k·60°
  const a = F / 2;
  const positions = [];
  sideAngles(sides, base, sweep).forEach((angles) => {
    const body = [{ x: x0, s: 1 }];
    let capScale = 1;
    if (fillet > 0.05) {
      body.push({ x: end - fillet, s: 1 });
      for (let i = 1; i <= 4; i++) {
        const phi = (i / 4) * (Math.PI / 2);
        const inset = fillet * (1 - Math.cos(phi));
        body.push({ x: end - fillet + fillet * Math.sin(phi), s: (a - inset) / a });
      }
      capScale = (a - fillet) / a;
    } else {
      body.push({ x: end, s: 1 });
    }
    strip(positions, body, angles, radius);
    face(positions, end, angles, (t) => radius(t) * capScale, round(0));
    face(positions, x0, angles, radius, round(D.collarR));
  });
  return toGeometry(THREE, positions);
}

// Knurl on the handle: two sets of helices at ±30° lead, as line segments
// just proud of the surface.
export function knurlGeometry(THREE) {
  const r = D.handleR + 0.12;
  const starts = 18;
  const lead = TAU * r * Math.tan(30 * RAD); // axial advance per turn
  const points = [];
  const steps = 40;
  [1, -1].forEach((hand) => {
    for (let k = 0; k < starts; k++) {
      const a0 = (k / starts) * TAU;
      let prev = null;
      for (let i = 0; i <= steps; i++) {
        const x = -D.knurlHalf + (2 * D.knurlHalf * i) / steps;
        const a = a0 + hand * ((x + D.knurlHalf) / lead) * TAU;
        const p = [x, r * Math.sin(a), r * Math.cos(a)];
        if (prev) points.push(...prev, ...p);
        prev = p;
      }
    }
  });
  // Ring at each end of the knurl.
  [-D.knurlHalf, D.knurlHalf].forEach((x) => {
    for (let i = 0; i < 48; i++) {
      const a = (i / 48) * TAU;
      const b = ((i + 1) / 48) * TAU;
      points.push(x, r * Math.sin(a), r * Math.cos(a), x, r * Math.sin(b), r * Math.cos(b));
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  return g;
}

// Half profile for Sketch1, in the sketch plane (x, -r): the outline a revolve
// turns about the axis, at a given mass. Closed along the axis.
export function profilePoints(mass) {
  const { corner, end } = headFor(mass);
  const right = [
    [D.handleHalf, D.handleR],
    [D.handleHalf, D.collarR],
    [D.collarEnd, D.collarR],
    [D.collarEnd, corner],
    [end, corner],
    [end, 0],
  ];
  const left = right.map(([x, r]) => [-x, r]).reverse();
  return [...left, ...right];
}
