// DFM consultancy scroll scene: a smoke alarm comes apart into its parts, the
// moulded top shell is turned over and opened as a quarter section, five
// moulding issues are called out and fixed in the model, and the written
// report arrives. Every value is a function of t, so the page can play any
// stretch of it in either direction.
//
// Timeline (seconds; the page's panes are set in
// src/app/services/dfm-consultancy/sceneConfig.js):
//   0.0   assembled alarm, raw grey plastic
//   2.0   exploded into eight parts; labels 3.0 to 5.8
//   5.6   other parts fade; the top shell turns over and lands open side up
//   7.5   quarter section opens; five callouts arrive 8.7 to 10.22
//  10.5   wall 4.0 -> 2.5 mm, draft 0 -> 3 deg, corner sharp -> R3.0,
//         ribs 3.0 -> 1.5 mm, bosses solid -> cored and gusseted
//  16.6   the shell takes its light grey finish; report slides in and ticks its five rows
//  19.5   END: everything settled (the landing loop and About reel pose)
import { stroke, setSegments } from "./lines";
import { METAL, metal, plastic, finishAt, edgeInk, withEdges, refreshEdges } from "./finish";

export const END = 19.5;

// ---- Top shell (millimetres; modelled open side up) ------------------------
const R = 52; // outer radius at the rim
const H = 30; // height, face to rim
const VENT_Y1 = 13;
const VENT_Y2 = 23;
const VENTS = 32;
const PILLAR_HALF = (2.4 * Math.PI) / 180;
const GRILLE = [
  [4, 6],
  [8, 10],
  [12, 14],
];
const SPOKES = [45, 135, 225, 315].map((d) => (d * Math.PI) / 180);
const SPOKE_HALF_WIDTH = 1.5; // mm
const RING_R1 = 16;
const RING_R2 = 17.6;
const RING_H = 9;
const RIB_H = 8;
const RIB_ANGLES = [0, 60, 120, 180, 240, 300].map((d) => (d * Math.PI) / 180);
const BOSS_R = 34;
const BOSS_OR = 3.6;
const BOSS_H = 20;
const BOSS_ANGLES = [60, 180, 300].map((d) => (d * Math.PI) / 180);

// ---- Assembly stack (y up, shell face uppermost) ---------------------------
const SHELL_Y = 46.5; // shell face height when assembled
const LIFT = { plate: 0, screws: 9, base: 32, pcb: 56, battery: 76, chamber: 98, sounder: 106, shell: 152 };

const TAU = Math.PI * 2;
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;
const bump = (t, a, b) => ramp(t, a - 0.2, a) * (1 - ramp(t, b, b + 0.2));

const FIX = {
  wall: [10.5, 11.5],
  draft: [11.7, 12.7],
  corner: [12.9, 13.9],
  rib: [14.1, 15.1],
  boss: [15.3, 16.3],
};

export function paramsAt(t) {
  return {
    explode: easeInOut(ramp(t, 2.0, 3.4)),
    others: 1 - ramp(t, 5.6, 6.4),
    flip: easeInOut(ramp(t, 5.9, 7.5)),
    open: easeOut(ramp(t, 7.5, 8.7)) * (Math.PI / 2),
    wall: lerp(4, 2.5, easeInOut(ramp(t, ...FIX.wall))),
    draft: lerp(0, 3, easeInOut(ramp(t, ...FIX.draft))),
    corner: lerp(0, 3, easeInOut(ramp(t, ...FIX.corner))),
    rib: lerp(3, 1.5, easeInOut(ramp(t, ...FIX.rib))),
    boss: easeInOut(ramp(t, ...FIX.boss)),
    finish: easeInOut(ramp(t, 16.6, 17.4)),
  };
}

// Angular spans. solidSpans: the parts of [a, b] covered by `centres` +/- half.
// Each span records whether its ends are real edges or the section cut.
function solidSpans(centres, half, a, b) {
  const spans = [];
  for (const c of centres) {
    for (const turn of [-TAU, 0, TAU]) {
      const s = c + turn - half;
      const e = c + turn + half;
      const s2 = Math.max(s, a);
      const e2 = Math.min(e, b);
      if (e2 - s2 > 1e-6) spans.push({ s: s2, e: e2, sEdge: s2 === s, eEdge: e2 === e });
    }
  }
  return spans.sort((p, q) => p.s - q.s);
}
function gapSpans(solids, a, b) {
  const gaps = [];
  let at = a;
  for (const span of solids) {
    if (span.s - at > 1e-6) gaps.push([at, span.s]);
    at = span.e;
  }
  if (b - at > 1e-6) gaps.push([at, b]);
  return gaps;
}

export function create({ THREE, tokens, fontFamily }) {
  const object = new THREE.Group();
  const body = new THREE.Group(); // turns in the showcase
  object.add(body);
  const textures = new Map();

  // One indexed mesh assembled from revolved profiles and flat patches.
  function builder() {
    const pos = [];
    const idx = [];
    return {
      // Revolve a run of [r, y] points about the y axis from phi a to b.
      // Normals are smoothed along the run, so pass straight faces one at a time.
      revolve(pts, a = 0, b = TAU) {
        if (b - a < 1e-6) return;
        const n = Math.max(1, Math.ceil(((b - a) / TAU) * 128));
        const base = pos.length / 3;
        const m = pts.length;
        for (let i = 0; i <= n; i++) {
          const phi = a + ((b - a) * i) / n;
          const s = Math.sin(phi);
          const c = Math.cos(phi);
          for (const [r, y] of pts) pos.push(r * s, y, r * c);
        }
        for (let i = 0; i < n; i++) {
          for (let j = 0; j < m - 1; j++) {
            const p = base + i * m + j;
            const q = p + m;
            idx.push(p, q, p + 1, p + 1, q, q + 1);
          }
        }
      },
      // A flat polygon of [r, y] points in the meridian plane at angle phi.
      polygon(pts, phi) {
        const clean = pts.filter(
          (p, i) =>
            i === 0 || Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) > 1e-4
        );
        if (clean.length < 3) return;
        const base = pos.length / 3;
        const s = Math.sin(phi);
        const c = Math.cos(phi);
        for (const [r, y] of clean) pos.push(r * s, y, r * c);
        const tris = THREE.ShapeUtils.triangulateShape(
          clean.map(([r, y]) => new THREE.Vector2(r, y)),
          []
        );
        for (const tri of tris) idx.push(base + tri[0], base + tri[1], base + tri[2]);
      },
      build() {
        if (!pos.length) return new THREE.BufferGeometry();
        const geometry = new THREE.BufferGeometry();
        geometry.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
        geometry.setIndex(idx);
        geometry.computeVertexNormals();
        return geometry;
      },
    };
  }

  // ---- Materials --------------------------------------------------------
  // Moulded plastic in the house greys, shaded with edges (scenes/finish.js).
  // The top shell is raw grey while it is reviewed and takes its finished
  // light grey once the fixes are in; the other parts stay raw (they fade
  // before the finish). The PCB keeps a green solder mask: the one non-grey
  // part on the site.
  const skin = plastic(THREE, METAL.iron);
  const shellInk = edgeInk(THREE);
  const SHELL_FINISHED = { roughness: 0.6, metalness: 0, emissiveIntensity: 0.08 };
  const cutFace = new THREE.MeshBasicMaterial({ color: tokens.cut, side: THREE.DoubleSide });

  // The other parts fade as a set when the view moves to the shell.
  const otherMaterials = [];
  const othersInk = edgeInk(THREE, { transparent: true });
  otherMaterials.push(othersInk);
  const kept = (material) => {
    otherMaterials.push(material);
    return material;
  };
  const mBody = kept(plastic(THREE, METAL.iron, { transparent: true }));
  const mDark = kept(plastic(THREE, METAL.black, { transparent: true }));
  const mBoard = kept(plastic(THREE, 0x2f6a46, { transparent: true, roughness: 0.55 }));
  const mLight = kept(metal(THREE, METAL.steel, { transparent: true }));
  const mMetal = kept(metal(THREE, METAL.silver, { transparent: true }));

  // ---- Top shell --------------------------------------------------------
  const shell = new THREE.Group();
  body.add(shell);
  const shellMesh = withEdges(THREE, new THREE.Mesh(new THREE.BufferGeometry(), skin), shellInk);
  const capMesh = new THREE.Mesh(new THREE.BufferGeometry(), cutFace);
  // Where ribs, bosses and gussets meet the floor, wall and sounder ring.
  // They are separate meshes pushed into the shell, so neither mesh has an
  // edge along the join; the lines are worked out here instead.
  const joins = new THREE.LineSegments(new THREE.BufferGeometry(), shellInk);
  shell.add(shellMesh, capMesh, joins);

  const unitBox = new THREE.BoxGeometry(1, 1, 1);
  const shellEdges = new Map();
  const ribs = RIB_ANGLES.map((phi) => {
    const mesh = withEdges(THREE, new THREE.Mesh(unitBox, skin), shellInk, { cache: shellEdges });
    mesh.rotation.y = phi - Math.PI / 2; // local x runs radially
    mesh.userData.phi = phi;
    shell.add(mesh);
    return mesh;
  });
  const bosses = BOSS_ANGLES.map((phi) => {
    const mesh = withEdges(THREE, new THREE.Mesh(new THREE.BufferGeometry(), skin), shellInk);
    mesh.userData.phi = phi;
    shell.add(mesh);
    return mesh;
  });
  const gussetGeometry = new THREE.ExtrudeGeometry(
    new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(6.5, 0), new THREE.Vector2(0, 13)]),
    { depth: 1, bevelEnabled: false }
  );
  gussetGeometry.translate(0, 0, -0.5);
  const gussets = BOSS_ANGLES.flatMap((phi) =>
    [0, Math.PI].map((turn) => {
      const mesh = withEdges(THREE, new THREE.Mesh(gussetGeometry, skin), shellInk, { cache: shellEdges });
      mesh.rotation.y = phi + turn; // local x runs along the tangent
      mesh.userData = { phi, sign: turn === 0 ? 1 : -1 };
      shell.add(mesh);
      return mesh;
    })
  );

  function shellProfile({ wall, draft, corner }) {
    const slope = Math.tan((draft * Math.PI) / 180);
    const outer = (y) => R - (H - y) * slope;
    const inner = (y) => outer(y) - wall;
    // Corner fix: inside radius 0 -> 3.0; outside radius follows so the wall
    // stays uniform round the corner (outside = inside + wall at the end).
    const ro = lerp(2, 5.5, corner / 3);
    const cxo = outer(ro) - ro;
    const basePts = [];
    for (let i = 0; i <= 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * (Math.PI / 2);
      basePts.push([cxo + ro * Math.cos(a), ro + ro * Math.sin(a)]);
    }
    const cornerR = inner(wall);
    const filletPts = [];
    if (corner > 0.01) {
      for (let i = 0; i <= 10; i++) {
        const a = (-i / 10) * (Math.PI / 2);
        filletPts.push([cornerR - corner + corner * Math.cos(a), wall + corner + corner * Math.sin(a)]);
      }
    } else {
      filletPts.push([cornerR, wall]);
    }
    return { outer, inner, ro, cxo, basePts, filletPts, cornerR };
  }

  // The shell is rebuilt only when one of its parameters changes, so the
  // explode (0 to 7.5 s) and the finish and report (16.3 s on) cost nothing.
  let shellKey = null;
  let shellLast = null;
  const shellKeyOf = (p) =>
    ["open", "wall", "draft", "corner", "rib", "boss"]
      .map((k) => p[k].toFixed(4))
      .join(":");
  function buildShell(p) {
    const key = shellKeyOf(p);
    if (key === shellKey) return shellLast;
    shellKey = key;
    shellLast = rebuildShell(p);
    return shellLast;
  }

  function rebuildShell(p) {
    const { wall, corner } = p;
    const a = p.open / 2;
    const b = TAU - p.open / 2;
    const { outer, inner, ro, cxo, basePts, filletPts, cornerR } = shellProfile(p);
    const g = builder();

    // Face (y = 0) and floor (y = wall), with the sounder grille cut through.
    const floorEnd = cornerR - corner;
    const radii = [0, ...GRILLE.flat()];
    for (const [y, end] of [
      [0, cxo],
      [wall, floorEnd],
    ]) {
      for (let i = 0; i < radii.length - 1; i += 2) {
        const r1 = radii[i];
        const r2 = radii[i + 1];
        g.revolve([[r1, y], [r2, y]], a, b);
      }
      g.revolve([[radii[radii.length - 1], y], [end, y]], a, b);
    }
    for (const [r1, r2] of GRILLE) {
      const rm = (r1 + r2) / 2;
      const spokes = solidSpans(SPOKES, SPOKE_HALF_WIDTH / rm, a, b);
      for (const span of spokes) {
        g.revolve([[r1, 0], [r2, 0]], span.s, span.e);
        g.revolve([[r1, wall], [r2, wall]], span.s, span.e);
        const side = [[r1, 0], [r2, 0], [r2, wall], [r1, wall]];
        if (span.sEdge) g.polygon(side, span.s);
        if (span.eEdge) g.polygon(side, span.e);
      }
      for (const [s, e] of gapSpans(spokes, a, b)) {
        g.revolve([[r1, 0], [r1, wall]], s, e);
        g.revolve([[r2, 0], [r2, wall]], s, e);
      }
    }

    // Corner radii.
    g.revolve(basePts, a, b);
    if (filletPts.length > 1) g.revolve(filletPts, a, b);

    // Side wall, outside and inside, with the vent slots cut through.
    const filletTop = filletPts[0];
    g.revolve([[cxo + ro, ro], [outer(VENT_Y1), VENT_Y1]], a, b);
    g.revolve([[outer(VENT_Y2), VENT_Y2], [outer(H), H]], a, b);
    g.revolve([[inner(VENT_Y2), VENT_Y2], [inner(H), H]], a, b);
    g.revolve([filletTop, [inner(VENT_Y1), VENT_Y1]], a, b);
    g.revolve([[outer(H), H], [inner(H), H]], a, b);
    const pillarCentres = Array.from({ length: VENTS }, (_, i) => (i * TAU) / VENTS);
    const pillars = solidSpans(pillarCentres, PILLAR_HALF, a, b);
    const pillarSide = [
      [inner(VENT_Y1), VENT_Y1],
      [outer(VENT_Y1), VENT_Y1],
      [outer(VENT_Y2), VENT_Y2],
      [inner(VENT_Y2), VENT_Y2],
    ];
    for (const span of pillars) {
      g.revolve([[outer(VENT_Y1), VENT_Y1], [outer(VENT_Y2), VENT_Y2]], span.s, span.e);
      g.revolve([[inner(VENT_Y1), VENT_Y1], [inner(VENT_Y2), VENT_Y2]], span.s, span.e);
      if (span.sEdge) g.polygon(pillarSide, span.s);
      if (span.eEdge) g.polygon(pillarSide, span.e);
    }
    for (const [s, e] of gapSpans(pillars, a, b)) {
      g.revolve([[outer(VENT_Y1), VENT_Y1], [inner(VENT_Y1), VENT_Y1]], s, e);
      g.revolve([[outer(VENT_Y2), VENT_Y2], [inner(VENT_Y2), VENT_Y2]], s, e);
    }

    // Sounder ring standing on the floor.
    const ringTop = wall + RING_H;
    g.revolve([[RING_R1, wall], [RING_R1, ringTop]], a, b);
    g.revolve([[RING_R1, ringTop], [RING_R2, ringTop]], a, b);
    g.revolve([[RING_R2, ringTop], [RING_R2, wall]], a, b);

    shellMesh.geometry.dispose();
    shellMesh.geometry = g.build();
    refreshEdges(THREE, shellMesh);

    // Section faces.
    const caps = builder();
    if (p.open > 0.001) {
      const outline = [
        [0, 0],
        ...basePts,
        [outer(H), H],
        [inner(H), H],
        ...filletPts,
        [0, wall],
      ];
      const ring = [
        [RING_R1, wall],
        [RING_R2, wall],
        [RING_R2, ringTop],
        [RING_R1, ringTop],
      ];
      for (const phi of [a, b]) {
        caps.polygon(outline, phi);
        caps.polygon(ring, phi);
      }
    }
    capMesh.geometry.dispose();
    capMesh.geometry = caps.build();
    capMesh.visible = p.open > 0.001;

    // Ribs: ring to wall. The rib on the section's centreline is cut away.
    // The end runs into the wall at the rib's full height: the wall leans
    // out with the draft, so a shorter rib leaves a gap at the top.
    const ribTop = wall + RIB_H - 0.1;
    const wallFoot = filletPts[0];
    const wallAt = (y) =>
      y <= wallFoot[1]
        ? wallFoot[0]
        : lerp(wallFoot[0], inner(VENT_Y1), (y - wallFoot[1]) / (VENT_Y1 - wallFoot[1]));
    const ribEnd = wallAt(ribTop) + 0.6;
    const ribStart = RING_R2 - 0.3;
    ribs.forEach((mesh) => {
      const phi = mesh.userData.phi;
      const mid = (ribStart + ribEnd) / 2;
      mesh.position.set(mid * Math.sin(phi), wall + RIB_H / 2 - 0.1, mid * Math.cos(phi));
      mesh.scale.set(ribEnd - ribStart, RIB_H, p.rib);
      mesh.visible = !(phi === 0 && p.open > 0.02);
    });

    // Bosses: solid posts, then cored. Gussets grow with the same fix.
    const core = lerp(0.02, 1.5, p.boss);
    const depth = 14 * p.boss;
    bosses.forEach((mesh) => {
      const phi = mesh.userData.phi;
      const bg = builder();
      bg.revolve([[BOSS_OR, 0], [BOSS_OR, BOSS_H]]);
      bg.revolve([[BOSS_OR, BOSS_H], [core, BOSS_H]]);
      bg.revolve([[core, BOSS_H], [core, BOSS_H - depth]]);
      bg.revolve([[core, BOSS_H - depth], [0, BOSS_H - depth]]);
      mesh.geometry.dispose();
      mesh.geometry = bg.build();
      refreshEdges(THREE, mesh);
      mesh.position.set(BOSS_R * Math.sin(phi), wall - 0.1, BOSS_R * Math.cos(phi));
    });
    gussets.forEach((mesh) => {
      const { phi, sign } = mesh.userData;
      const k = Math.max(p.boss, 0.0001);
      const off = BOSS_OR * 0.85 * sign;
      mesh.position.set(
        BOSS_R * Math.sin(phi) + off * Math.cos(phi),
        wall - 0.1,
        BOSS_R * Math.cos(phi) - off * Math.sin(phi)
      );
      mesh.scale.set(k, k, 1.5);
      mesh.visible = p.boss > 0.01;
    });

    // ---- Join lines ------------------------------------------------------
    const seg = [];
    const push = (a, b) => seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const polyline = (pts) => {
      for (let i = 1; i < pts.length; i++) push(pts[i - 1], pts[i]);
    };
    // A point at radius r on a surface of revolution, on the plane of a rib
    // side offset s from the rib's centreline at angle phi.
    // Lines lie on two surfaces at once, so they are lifted a hair off both
    // (up off the floor, in off the wall, out off the rib) to win the depth
    // test from every side.
    const PROUD = 0.08;
    const onSide = (r0, y0, phi, s0) => {
      // Off the sounder ring outwards; off the wall and fillet inwards.
      const r = r0 <= RING_R2 + 0.01 ? r0 + PROUD : r0 - PROUD;
      const y = y0 + PROUD;
      const s = s0 + Math.sign(s0) * PROUD;
      const along = Math.sqrt(Math.max(r * r - s * s, 0));
      return V(along * Math.sin(phi) + s * Math.cos(phi), y, along * Math.cos(phi) - s * Math.sin(phi));
    };
    // Floor, fillet and wall as one profile from the ring outwards, up to y.
    const footPath = (to) => {
      const pts = [[RING_R2, wall], [floorEnd, wall]];
      if (corner > 0.01) pts.push(...filletPts.slice().reverse().slice(1));
      pts.push([wallAt(to), to]);
      return pts;
    };
    ribs.forEach((mesh) => {
      if (!mesh.visible) return;
      const phi = mesh.userData.phi;
      for (const side of [-1, 1]) {
        const s = (side * p.rib) / 2;
        polyline(footPath(ribTop).map(([r, y]) => onSide(r, y, phi, s)));
        push(onSide(RING_R2, wall, phi, s), onSide(RING_R2, ribTop, phi, s));
      }
      const half = p.rib / 2;
      push(onSide(RING_R2, ribTop, phi, -half), onSide(RING_R2, ribTop, phi, half));
      push(onSide(wallAt(ribTop), ribTop, phi, -half), onSide(wallAt(ribTop), ribTop, phi, half));
    });
    // Bosses on the floor.
    bosses.forEach((mesh) => {
      const c = mesh.position;
      const ring = [];
      for (let i = 0; i <= 32; i++) {
        const a = (i / 32) * TAU;
        ring.push(V(c.x + (BOSS_OR + PROUD) * Math.cos(a), wall + PROUD, c.z + (BOSS_OR + PROUD) * Math.sin(a)));
      }
      polyline(ring);
    });
    // Gussets: on the floor from the boss outwards, and up the boss. Worked
    // out in the gusset's own frame (before its scale), then placed.
    if (p.boss > 0.01) {
      const k = Math.max(p.boss, 0.0001);
      const zHalf = 0.75; // world half-thickness (depth 1 x scale 1.5)
      const xIn = (Math.sqrt(BOSS_OR ** 2 - zHalf ** 2) - BOSS_OR * 0.85) / k;
      const yFloor = 0.1 / k;
      const xEnd = 6.5 * (1 - yFloor / 13);
      const yUp = 13 * (1 - xIn / 6.5);
      gussets.forEach((mesh) => {
        mesh.updateMatrix();
        const at = (x, y, z) =>
          V(x, y, z + Math.sign(z) * (PROUD / 1.5)).applyMatrix4(mesh.matrix).add(V(0, PROUD, 0));
        for (const z of [-0.5, 0.5]) {
          push(at(xIn, yFloor, z), at(xEnd, yFloor, z));
          push(at(xIn, yFloor, z), at(xIn, yUp, z));
        }
        push(at(xEnd, yFloor, -0.5), at(xEnd, yFloor, 0.5));
        push(at(xIn, yUp, -0.5), at(xIn, yUp, 0.5));
      });
    }
    joins.geometry.dispose();
    joins.geometry = new THREE.BufferGeometry();
    joins.geometry.setAttribute("position", new THREE.Float32BufferAttribute(seg, 3));

    return { outer, inner };
  }

  // ---- The other parts (built once) -------------------------------------
  const others = new THREE.Group();
  body.add(others);
  const part = (name) => {
    const group = new THREE.Group();
    group.userData.name = name;
    others.add(group);
    return group;
  };
  const othersEdges = new Map();
  const add = (group, geometry, material, x = 0, y = 0, z = 0) => {
    const mesh = withEdges(THREE, new THREE.Mesh(geometry, material), othersInk, {
      cache: othersEdges,
    });
    mesh.position.set(x, y, z);
    group.add(mesh);
    return mesh;
  };
  const cyl = (r, h, seg = 48) => new THREE.CylinderGeometry(r, r, h, seg);
  const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
  // Screw positions: the shell's bosses, seen from the assembled side.
  const screwAt = BOSS_ANGLES.map((phi) => [BOSS_R * Math.sin(phi), -BOSS_R * Math.cos(phi)]);
  const disc = (radius, holes) => {
    const shape = new THREE.Shape();
    shape.absarc(0, 0, radius, 0, TAU);
    for (const [x, z, r] of holes) {
      const hole = new THREE.Path();
      hole.absarc(x, -z, r, 0, TAU, true);
      shape.holes.push(hole);
    }
    return shape;
  };
  const flat = (shape, depth) => {
    const geometry = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 48 });
    geometry.rotateX(-Math.PI / 2);
    return geometry;
  };

  // Mounting plate, with two keyhole slots and a cable hole.
  const plate = part("plate");
  {
    const shape = disc(43, [[0, 0, 9]]);
    for (const side of [-1, 1]) {
      const key = new THREE.Path();
      key.absarc(side * 30, 0, 3.6, 0, TAU, true);
      shape.holes.push(key);
      const slot = new THREE.Path();
      slot.absarc(side * 30, 9, 1.8, 0, Math.PI, true);
      slot.absarc(side * 30, 3, 1.8, Math.PI, TAU, true);
      shape.holes.push(slot);
    }
    add(plate, flat(shape, 2.5), mDark);
    for (const side of [-1, 1]) add(plate, box(5, 3, 14), mDark, 0, 3.5, side * 36);
  }

  // Screws.
  const screws = part("screws");
  for (const [x, z] of screwAt) {
    add(screws, cyl(3, 2, 24), mMetal, x, 4, z);
    add(screws, cyl(1.3, 15, 16), mMetal, x, 12.5, z);
  }

  // Base shell: a shallow tray with screw towers and a battery bay.
  const base = part("base");
  {
    const profile = [
      [0, 0], [47, 0], [49.4, 0.5], [51.2, 1.8], [52, 4], [52, 14],
      [49.5, 14], [49.5, 3.2], [48.6, 2.6], [0, 2.5],
    ].map(([r, y]) => new THREE.Vector2(r, y));
    add(base, new THREE.LatheGeometry(profile, 96), mBody, 0, 2.5, 0);
    for (const [x, z] of screwAt) {
      const tower = new THREE.LatheGeometry(
        [[1.6, 0], [1.6, 7], [3.4, 7], [3.4, 0]].map(([r, y]) => new THREE.Vector2(r, y)),
        24
      );
      add(base, tower, mBody, x, 5, z);
    }
    add(base, box(50, 9, 1.4), mBody, 0, 9.5, -14.5);
    add(base, box(1.4, 9, 26), mBody, -25, 9.5, -28);
    add(base, box(1.4, 9, 26), mBody, 25, 9.5, -28);
  }

  // PCB and components.
  const pcb = part("pcb");
  {
    add(pcb, flat(disc(44.5, screwAt.map(([x, z]) => [x, z, 4.6])), 1.6), mBoard, 0, 9, 0);
    const top = 10.6;
    add(pcb, box(10, 1.8, 10), mDark, 27, top + 0.9, 18); // IC
    add(pcb, box(7, 1.4, 5), mDark, 12, top + 0.7, 30);
    add(pcb, cyl(3.4, 9, 24), mLight, -24, top + 4.5, 8); // capacitors
    add(pcb, cyl(2.6, 7, 24), mLight, -33, top + 3.5, 16);
    add(pcb, cyl(2.6, 7, 24), mLight, 36, top + 3.5, 2);
    add(pcb, box(9, 7.5, 9), mBody, -16, top + 3.75, 28); // inductor
    for (let i = 0; i < 6; i++) add(pcb, box(1.6, 1.1, 3.6), mLight, -6 + i * 3.2, top + 0.55, 22);
    for (let i = 0; i < 4; i++) add(pcb, box(3.6, 1.1, 1.6), mLight, 22, top + 0.55, 30 + i * 2.8);
    add(pcb, cyl(1.6, 5, 16), mMetal, 38, top + 2.5, 14); // LED
    add(pcb, box(3, 6, 1), mMetal, -14, top + 3, -15.5); // battery contacts
    add(pcb, box(3, 6, 1), mMetal, 14, top + 3, -15.5);
  }

  // Smoke chamber: a ring of angled fins between two plates.
  const chamber = part("chamber");
  {
    add(chamber, cyl(15.5, 1.6), mDark, 0, 11.4, 0);
    add(chamber, cyl(15.5, 1.6), mDark, 0, 25.4, 0);
    const fin = box(7, 12.4, 0.9);
    for (let i = 0; i < 20; i++) {
      const phi = (i * TAU) / 20;
      const mesh = add(chamber, fin, mDark, 11.8 * Math.sin(phi), 18.4, 11.8 * Math.cos(phi));
      mesh.rotation.y = phi - Math.PI / 2 + 0.75;
    }
    add(chamber, cyl(4, 12.4, 24), mBody, 0, 18.4, 0);
  }

  // 9 V battery.
  const battery = part("battery");
  {
    add(battery, box(44, 16.5, 24), mBody, 0, 18.9, -28);
    add(battery, box(44.2, 16.7, 9), mLight, 0, 18.9, -28);
    const a = add(battery, cyl(2.8, 2.6, 20), mMetal, 23.3, 18.9, -33);
    const b = add(battery, cyl(3.6, 2.6, 6), mMetal, 23.3, 18.9, -22);
    a.rotation.z = b.rotation.z = Math.PI / 2;
  }

  // Piezo sounder.
  const sounder = part("sounder");
  add(sounder, cyl(14.6, 2.4), mLight, 0, 36.4, 0);
  add(sounder, cyl(9.5, 3.4), mMetal, 0, 36.9, 0);
  add(sounder, cyl(2.2, 4.4, 24), mDark, 0, 37.4, 0);

  const partGroups = { plate, screws, base, pcb, chamber, battery, sounder };

  // ---- Text and line helpers --------------------------------------------
  const annotated = [];
  let annotationFade = 1;
  const annotate = (node, materials) => {
    const entry = { node, materials, base: 0 };
    annotated.push(entry);
    return entry;
  };
  const applyFade = () => {
    annotated.forEach((entry) => {
      const opacity = entry.base * annotationFade;
      entry.materials.forEach((material) => {
        material.opacity = opacity;
      });
      entry.node.visible = opacity > 0.001;
    });
  };

  function setMap(material, texture) {
    if (material.map === texture) return;
    material.map = texture;
    material.needsUpdate = true;
  }

  const TEXT_W = 560;
  function textTexture(text, align) {
    const key = `${align}:${text}`;
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = TEXT_W;
    c.height = 96;
    const ctx = c.getContext("2d");
    ctx.font = `400 44px ${fontFamily}`;
    ctx.textBaseline = "middle";
    ctx.textAlign = align;
    ctx.fillStyle = tokens.ink;
    ctx.fillText(text, align === "right" ? TEXT_W - 8 : 8, 50);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(key, texture);
    return texture;
  }

  function ringTexture() {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const ctx = c.getContext("2d");
    ctx.strokeStyle = new THREE.Color(tokens.cyan).getStyle();
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(32, 32, 26, 0, TAU);
    ctx.stroke();
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  }
  const ringMap = ringTexture();

  // A leader line with a text label. size: label height in scene units.
  function callout(parent, { size = 6.8, align = "left", marker = false } = {}) {
    const group = new THREE.Group();
    const leader = stroke(tokens.cyan, 1.5);
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
    label.center.set(align === "right" ? 1 : 0, 0.5);
    label.scale.set((size * TEXT_W) / 96, size, 1);
    group.add(leader, label);
    let dot = null;
    if (marker) {
      dot = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringMap, transparent: true, depthTest: false }));
      dot.scale.set(size / 2, size / 2, 1);
      group.add(dot);
    }
    parent.add(group);
    const entry = annotate(group, [leader.material, label.material, dot?.material].filter(Boolean));
    const gap = new THREE.Vector3(align === "right" ? size * 0.25 : -size * 0.25, 0, 0);
    return {
      set(anchor, labelAt, text, opacity) {
        label.position.copy(labelAt);
        setSegments(leader, [anchor, labelAt.clone().add(gap)]);
        setMap(label.material, textTexture(text, align));
        if (dot) dot.position.copy(anchor);
        entry.base = opacity;
      },
    };
  }

  // ---- Exploded-view labels ---------------------------------------------
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const partLabels = [
    { text: "Top shell", key: "shell", y: SHELL_Y - 12, edge: 52, side: 1 },
    { text: "Sounder", key: "sounder", y: 37, edge: 15, side: 1 },
    { text: "Smoke chamber", key: "chamber", y: 18, edge: 16, side: 1 },
    { text: "9 V battery", key: "battery", y: 19, edge: -22, side: -1, z: -28 },
    { text: "PCB", key: "pcb", y: 10, edge: 44.5, side: 1 },
    { text: "Base", key: "base", y: 9, edge: 52, side: 1 },
    { text: "3 screws", key: "screws", y: 12, edge: -2.5, side: -1, z: 34 },
    { text: "Mounting plate", key: "plate", y: 1.5, edge: 43, side: 1 },
  ].map((spec) => ({
    ...spec,
    callout: callout(object, { size: 16, align: spec.side === 1 ? "left" : "right" }),
  }));

  // ---- Review callouts (on the shell, after it has landed) --------------
  const CALLOUT = 8; // label height in scene units
  const wallCallout = callout(body, { size: CALLOUT });
  const draftCallout = callout(body, { size: CALLOUT, marker: true });
  const cornerCallout = callout(body, { size: CALLOUT, marker: true });
  const ribCallout = callout(body, { size: CALLOUT, align: "right", marker: true });
  const bossCallout = callout(body, { size: CALLOUT, marker: true });
  const wallTick = stroke(tokens.cyan, 2.5);
  const draftRef = stroke(tokens.cyan, 1.5, true, { dashSize: 2.2, gapSize: 1.6 });
  body.add(wallTick, draftRef);
  const wallTickFade = annotate(wallTick, [wallTick.material]);
  const draftRefFade = annotate(draftRef, [draftRef.material]);

  // ---- Report page ------------------------------------------------------
  const findings = [
    ["Wall", "4.0 → 2.5 mm"],
    ["Draft", "0° → 3°"],
    ["Corner", "sharp → R3.0"],
    ["Ribs", "3.0 → 1.5 mm"],
    ["Bosses", "solid → cored"],
  ];
  function reportTexture(ticked) {
    const key = `report-${ticked}`;
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = 480;
    c.height = 760;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#f8fafc";
    ctx.beginPath();
    ctx.roundRect(0, 0, 480, 760, 16);
    ctx.fill();
    ctx.fillStyle = "#475569";
    ctx.font = `600 22px ${fontFamily}`;
    ctx.fillText("DFM REPORT", 40, 70);
    ctx.fillStyle = "#0f172a";
    ctx.font = `300 40px ${fontFamily}`;
    ctx.fillText("Top shell", 40, 128);
    findings.forEach(([name, change], i) => {
      const y = 208 + i * 110;
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, y - 42);
      ctx.lineTo(440, y - 42);
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.font = `600 20px ${fontFamily}`;
      ctx.fillText(name.toUpperCase(), 40, y);
      ctx.fillStyle = "#0f172a";
      ctx.font = `400 40px ${fontFamily}`;
      ctx.fillText(change, 40, y + 44);
      if (i < ticked) {
        ctx.strokeStyle = "#0e7490";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(396, y + 22);
        ctx.lineTo(410, y + 36);
        ctx.lineTo(436, y + 6);
        ctx.stroke();
      }
    });
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(key, texture);
    return texture;
  }
  const report = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false }));
  report.scale.set(44.2, 70, 1);
  object.add(report);

  // ---- Update -----------------------------------------------------------
  function update(t) {
    const p = paramsAt(t);
    const { outer, inner } = buildShell(p);

    // Assembly: parts lift apart, then everything but the shell fades.
    for (const [name, group] of Object.entries(partGroups)) {
      group.position.y = LIFT[name] * p.explode;
    }
    others.visible = p.others > 0.001;
    otherMaterials.forEach((material) => {
      material.opacity = p.others;
      material.depthWrite = p.others > 0.5;
    });

    // The shell sits face up on the stack, then turns over and lands.
    shell.rotation.x = Math.PI * (1 - p.flip);
    shell.position.y = lerp(SHELL_Y + LIFT.shell * p.explode, 0, p.flip);

    finishAt(skin, METAL.bright, p.finish, SHELL_FINISHED);

    // Exploded-view labels, bottom to top.
    partLabels.forEach((spec, i) => {
      const order = partLabels.length - 1 - i;
      const on = ramp(t, 3.0 + order * 0.12, 3.4 + order * 0.12) * (1 - ramp(t, 5.4, 5.8));
      const y = spec.y + LIFT[spec.key] * p.explode;
      const z = spec.z ?? 0;
      spec.callout.set(V(spec.edge, y, z), V(spec.side * 66, y, z), spec.text, on);
    });

    // Review callouts sit on the right-hand cut face.
    const phi = p.open / 2;
    const onFace = (r, y) => V(r * Math.sin(phi), y, r * Math.cos(phi));
    const lift = (v) => v.add(V(0.2, 0, 0.6));

    const on = Object.fromEntries(Object.entries(FIX).map(([k, [a, b]]) => [k, bump(t, a, b)]));
    const dim = (self) =>
      1 - 0.6 * Math.max(...Object.entries(on).filter(([k]) => k !== self).map(([, v]) => v));
    // All five are in by 10.22, before the first fix starts to dim the others.
    const arrive = (i) => ramp(t, 8.7 + i * 0.28, 9.1 + i * 0.28);

    const wallA = arrive(0) * dim("wall");
    const yw = 18;
    const w1 = lift(onFace(inner(yw), yw));
    const w2 = lift(onFace(outer(yw), yw));
    setSegments(wallTick, [w1, w2]);
    wallTickFade.base = wallA;
    wallCallout.set(w2, V(56, 17, 34), `Wall ${p.wall.toFixed(1)} mm`, wallA);

    const draftA = arrive(1) * dim("draft");
    setSegments(draftRef, [lift(onFace(R, -4)), lift(onFace(R, H + 7))]);
    draftRefFade.base = draftA;
    draftCallout.set(lift(onFace(R, H)), V(55, 42, 34), `Draft ${Math.round(p.draft)}°`, draftA);

    const cornerA = arrive(2) * dim("corner");
    cornerCallout.set(
      lift(onFace(inner(p.wall), p.wall)),
      V(55, -7, 44),
      p.corner < 0.05 ? "Sharp corner" : `R${p.corner.toFixed(1)} corner`,
      cornerA
    );

    const ribA = arrive(3) * dim("rib");
    ribCallout.set(V(0, p.wall + RIB_H, -24), V(-34, 50, -24), `Rib ${p.rib.toFixed(1)} mm`, ribA);

    const bossA = arrive(4) * dim("boss");
    bossCallout.set(
      V(0, p.wall + BOSS_H, -BOSS_R),
      V(14, 58, -BOSS_R),
      p.boss < 0.02 ? "Solid boss" : p.boss < 0.98 ? "Boss cored" : "Cored, gusseted",
      bossA
    );

    const reportIn = easeOut(ramp(t, 17.2, 17.8));
    const ticked = Math.max(0, Math.min(5, Math.floor((t - 17.9) / 0.22) + 1));
    report.visible = reportIn > 0.001;
    setMap(report.material, reportTexture(t < 17.9 ? 0 : ticked));
    report.material.opacity = reportIn;
    report.position.set(lerp(-86, -80, reportIn), 36, 0);

    applyFade();
  }

  function view({ spin, showcase }) {
    body.rotation.y = spin;
    annotationFade = 1 - showcase;
    applyFade();
  }

  // Camera: wide on the assembly, wider for the exploded stack, then in on
  // the shell from above so the inside reads.
  const deg = Math.PI / 180;
  const SHELL_DISTANCE = 300;
  // Aim a little left of the shell so the report fits beside it in a 4:3 frame.
  const SHELL_AIM_X = -7;
  const target = new THREE.Vector3();
  function at(t) {
    const up = easeInOut(ramp(t, 1.9, 3.4));
    const focus = easeInOut(ramp(t, 5.7, 7.5));
    const distance = lerp(lerp(SHELL_DISTANCE, 500, up), SHELL_DISTANCE, focus);
    const elevation = lerp(lerp(22, 15, up), 31, focus) * deg;
    target.set(SHELL_AIM_X * focus, lerp(lerp(22, 102, up), 20, focus), 0);
    return { target, distance, elevation };
  }

  return {
    object,
    end: END,
    update,
    view,
    camera: {
      target: new THREE.Vector3(SHELL_AIM_X, 20, 0),
      distance: SHELL_DISTANCE,
      elevation: 31 * deg,
      swing: 11 * deg,
      period: 20,
      showcaseElevation: 34 * deg,
      spinPeriod: 24,
      at,
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
      ringMap.dispose();
      unitBox.dispose();
      gussetGeometry.dispose();
    },
  };
}
