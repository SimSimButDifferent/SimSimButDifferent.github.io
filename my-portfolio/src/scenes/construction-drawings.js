// Construction drawings scroll scene: the centrifugal pump (the same part as
// the reverse engineering page, src/scenes/parts/pump.js) shrinks to an
// isometric view on an A3 sheet. An end view is drawn from the suction side,
// the cutting plane A-A is marked through the shaft axis, and section A-A is
// projected beside it (first-angle) with its cut faces hatched. The drawing
// is then dimensioned and toleranced, the seven parts are ballooned on the
// section, and the bill of materials and title block fill in. Every value is
// a function of t, so the scene can be scrubbed in either direction.
//
// Units are millimetres. The sheet is A3 and the views are drawn at 1:2, as
// the title block says, so a pump dimension of 132 is 66 on the sheet. Text
// heights are about three times real drawing height, so the sheet reads at
// the canvas size on the page.
//
// Pump axes (see parts/pump.js): shaft along x (suction towards +x),
// discharge up (+y), discharge offset towards +z. Two views:
//   End view, seen from the suction end: sheet x = EV.x - z/2, y = EV.y + y/2
//   Section A-A, seen from +z, cut on z = 0: sheet x = SV.x + x/2, y = SV.y + y/2
// (y measured from the shaft axis.) Section A-A sits to the right of the end
// view: in first-angle, a view from the left is placed on the right.
//
// Timeline (seconds):
//   0.0  the pump, large, slow drift
//   3.0  it shrinks to the isometric view top right; the sheet border draws
//   4.5  end view, hidden impeller, centre lines; cutting plane A-A
//   5.8  projection lines across; section A-A outlines, then hatching
//   7.6  dimensions: 282, 132, 87, Ø165, 4× Ø18 PCD 125, 180, Ø20 H7
//   9.4  datums A and B; flatness, perpendicularity and position frames
//  10.5  balloons 1 to 7 on the section
//  11.3  bill of materials builds, then the tolerance row and title block

import { stroke, setSegments } from "./lines";
import { PUMP, PUMP_FINISH, pumpGeometries, pumpAssembly, voluteRadius } from "./parts/pump";
import { hatchLines } from "@/lib/hatch.mjs";

const RAD = Math.PI / 180;
export const END = 13;

// Sheet: A3 landscape, 10 mm border. Sheet coordinates have their origin at
// the sheet's centre, x right, y up.
const SHEET_W = 420;
const SHEET_H = 297;
const MARGIN = 10;
const IN_X = SHEET_W / 2 - MARGIN;
const IN_Y = SHEET_H / 2 - MARGIN;
const LIFT = 4; // sheet bottom above the floor
const SHEET_Y = SHEET_H / 2 + LIFT; // world height of the sheet's centre

// Drawing scale and view placement (shaft axis of each view, on the sheet).
const G = 0.42;
const EV = { x: -98, y: 26 };
const SV = { x: 28, y: 26 };
// Balloon positions below were set out at G 0.5 about the section's centre
// (40, 30); BALLOON_K carries them to the current scale and place.
const BALLOON_K = G / 0.5;
// Isometric view, standing off the sheet, top right.
const ISO = { x: 124, y: 62, z: 60, scale: 0.3 };

// Text heights (em, mm).
const DIM_EM = 11;
const FRAME_H = 11.5;
const FRAME_EM = 8.8;
const TABLE_EM = 9;
const LABEL_EM = 7.5;
const VALUE_EM = 9;
const TEXT_RES = 10; // texture pixels per millimetre

// Pump size on stage: large in beat 01, ISO.scale on the sheet.
const BIG = 0.62;
// The showcase is built at the same millimetre scale, then the whole scene
// is shrunk by this factor (as the other pages' showcases are framed).
const SHOWCASE_ZOOM = 0.62;
// In the showcase the drawing sheet is the backdrop: it fills most of the
// frame, leaning back to face the raised camera like a drawing board. The
// finished pump turns at the isometric view's place on the sheet, standing
// off the sheet far enough to clear it as it turns.
const SHOWCASE_SHEET = { y: 164, z: -60, lean: -30 * RAD, scale: 1.25 };
const SHOWCASE_DIM = 0.55; // sheet brightness behind the turning part
// `at` is the turning pump's place on the sheet, clear of the border, the
// section's flags and the bill of materials.
const SHOWCASE_MODEL = { scale: 0.34, standOff: 95, at: { x: 124, y: 62 } };

// Isometric-style orientation: turned so the suction flange and the volute
// face the camera, then tipped towards the viewer.
const ISO_TURN = -42 * RAD;
const ISO_TIP = 24 * RAD;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;

// Dimension placements: extension lines first, then the dimension line, then
// the value. Times are when each dimension starts.
const DIM_TIMES = {
  d282: 7.6,
  d132: 7.85,
  d87: 8.1,
  d165: 8.35,
  d18: 8.6,
  d180: 8.85,
  d20: 9.1,
};
const placeDim = (t, start) => ({
  extension: ramp(t, start, start + 0.1),
  line: ramp(t, start + 0.08, start + 0.2),
  value: ramp(t, start + 0.15, start + 0.27),
});
const flag = (t, start) => ({
  leader: ramp(t, start, start + 0.1),
  box: ramp(t, start + 0.07, start + 0.17),
});
const BOM_ROWS = 8;

export function paramsAt(t) {
  const move = easeInOut(ramp(t, 3.0, 4.4));
  const dims = {};
  Object.entries(DIM_TIMES).forEach(([key, start]) => {
    dims[key] = placeDim(t, start);
  });
  return {
    move,
    drift: (1 - move) * Math.sin((2 * Math.PI * t) / 15),
    fill: ramp(t, 3.3, 3.8),
    outer: ramp(t, 3.3, 4.0),
    inner: ramp(t, 3.6, 4.3),
    endOutline: ramp(t, 4.5, 5.3),
    endHidden: ramp(t, 5.2, 5.45),
    endCentres: ramp(t, 5.3, 5.55),
    cutPlane: ramp(t, 5.5, 5.8),
    cutLetters: ramp(t, 5.7, 5.85),
    projection: ramp(t, 5.8, 6.1),
    projectionFade: 1 - ramp(t, 7.4, 7.8),
    sectionOutline: ramp(t, 6.1, 6.8),
    sectionCentre: ramp(t, 6.6, 6.8),
    hatch: ramp(t, 6.7, 7.25),
    sectionLabel: ramp(t, 7.0, 7.2),
    ...dims,
    datumA: flag(t, 9.4),
    flatness: flag(t, 9.6),
    datumB: flag(t, 9.8),
    perpendicularity: flag(t, 10.0),
    position: ramp(t, 10.2, 10.35),
    balloons: Array.from({ length: 7 }, (_, i) => {
      const a = 10.5 + i * 0.11;
      return { leader: ramp(t, a, a + 0.12), mark: ramp(t, a + 0.08, a + 0.2) };
    }),
    table: ramp(t, 11.3, 11.7),
    rows: Array.from({ length: BOM_ROWS }, (_, i) => {
      const a = 11.5 + i * 0.08;
      return ramp(t, a, a + 0.1);
    }),
    tolerances: ramp(t, 12.2, 12.35),
    title: ramp(t, 12.4, 12.55),
  };
}

// ---- Section profiles -------------------------------------------------------
// Cut faces on z = 0, as (x, r) in pump millimetres, r measured from the
// shaft axis: `up` above it, `down` below. The model's volute is a solid
// sweep; the drawing shows it as a cast passage with 6 mm walls.
const PASSAGE = 68; // inner radius of the volute passage
const WALL = 6;
const casingUpper = (outer) => [
  [80, 25], [80, 82.5], [64, 82.5], [64, 32], [28, 32], [24, 36],
  [24, outer - 7], [17, outer], [-17, outer], [-24, outer - 7],
  [-24, 118], [-32, 118], [-32, 62], [-12, 62], [-12, PASSAGE],
  [-18, PASSAGE + 6], [-18, outer - WALL - 6], [-12, outer - WALL],
  [12, outer - WALL], [18, outer - WALL - 6], [18, PASSAGE + 6],
  [12, PASSAGE], [12, 62], [16, 62], [16, 25],
];
// Below the axis the volute is larger (it grows towards the discharge), and
// the foot's web and base plate are cut too.
const casingLower = (outer) => [
  [80, 25], [80, 82.5], [64, 82.5], [64, 32], [28, 32], [24, 36],
  [24, outer - 7], [20, outer - 3], [20, 120], [32, 120], [32, 132],
  [-32, 132], [-32, 120], [-20, 120], [-20, outer - 3], [-24, outer - 7],
  [-24, 118], [-32, 118], [-32, 62], [-12, 62], [-12, PASSAGE],
  [-18, PASSAGE + 6], [-18, outer - WALL - 6], [-12, outer - WALL],
  [12, outer - WALL], [18, outer - WALL - 6], [18, PASSAGE + 6],
  [12, PASSAGE], [12, 62], [16, 62], [16, 25],
];
const COVER = [
  [-24.5, 24], [-24.5, 61.5], [-32.1, 61.5], [-32.1, 118], [-42.5, 118],
  [-44, 116.5], [-44, 36], [-66.5, 36], [-68, 34.5], [-68, 13], [-56, 13],
  [-56, 24],
];
const IMPELLER = [
  [-24, 10.1], [-24, 18], [-22, 18], [-20.5, 60], [-17, 60], [-18, 18],
  [10, 18], [16, 13], [16, 10.1],
];
const SEAL_ROTATING = [
  [-34, 12.6], [-34, 21], [-38, 21], [-38, 18.5], [-41, 18.5], [-41, 21],
  [-46, 21], [-46, 12.6],
];
const SEAL_SEAT = [[-47, 13], [-47, 23.5], [-56, 23.5], [-56, 13]];
// Bolt shank through the cover and casing flanges, revolved into the cutting
// plane at the PCD (bolts are not sectioned).
const BOLT_R = PUMP.boltPcd / 2;
const SHANK = [
  [-44.1, BOLT_R - 5], [-24, BOLT_R - 5], [-24, BOLT_R + 5], [-44.1, BOLT_R + 5],
];
// Volute outer radius at the top (phi = 90°) and bottom (270°) of the cut.
const VOLUTE_UP = voluteRadius(Math.PI / 2);
const VOLUTE_DOWN = voluteRadius((3 * Math.PI) / 2);

export function create({ THREE, tokens, fontFamily }) {
  // object: everything. body: the pump, which is the large model in beat 01,
  // the isometric view on the sheet, and the turning part in the showcase.
  // sheet: the drawing, which stays still.
  const object = new THREE.Group();
  const sheet = new THREE.Group();
  object.add(sheet);
  const body = new THREE.Group();
  object.add(body);
  const textures = new Map();
  const geometries = [];

  // Opacity of everything on the sheet, so the showcase can dim it.
  let ink = 1;

  // ---- Pump ---------------------------------------------------------------
  // Brushed silver, shaded with edges (see DESIGN_SYSTEM.md, "3D model
  // finish"). Low metalness: the stage has no environment map.
  const skin = new THREE.MeshStandardMaterial({
    color: PUMP_FINISH.silver,
    roughness: 0.38,
    metalness: 0.3,
    // A little self-light, so faces turned from the key light stay light.
    emissive: PUMP_FINISH.silver,
    emissiveIntensity: 0.1,
    // Double-sided, as on the reverse engineering page: the discs (cover,
    // impeller, flanges) are open shells and vanish from behind otherwise.
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const edgeInk = new THREE.LineBasicMaterial({ color: PUMP_FINISH.edge });
  const pumpParts = pumpGeometries(THREE);
  Object.values(pumpParts).forEach((g) => geometries.push(g));
  const { group: assembly } = pumpAssembly(THREE, pumpParts, skin, edgeInk);
  // Centre the assembly on the pivot, so it turns about its own middle.
  const bounds = new THREE.Box3().setFromObject(assembly);
  const middle = bounds.getCenter(new THREE.Vector3());
  const pivot = new THREE.Group();
  pivot.position.copy(middle).negate();
  pivot.add(assembly);
  body.add(pivot);

  // ---- Text -------------------------------------------------------------
  function cached(key, draw) {
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    const size = draw(null);
    c.width = Math.ceil(size.w * TEXT_RES);
    c.height = Math.ceil(size.h * TEXT_RES);
    const ctx = c.getContext("2d");
    ctx.scale(TEXT_RES, TEXT_RES);
    draw(ctx);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    texture.userData.size = size;
    textures.set(key, texture);
    return texture;
  }

  const measurer = document.createElement("canvas").getContext("2d");
  const font = (em, weight) => `${weight} ${em}px ${fontFamily}`;
  // Width of text in mm at the given em (canvas measures in its own px, and
  // the drawing context is scaled to mm).
  const measure = (text, em, weight = 400) => {
    measurer.font = font(em * TEXT_RES, weight);
    return measurer.measureText(text).width / TEXT_RES;
  };

  // A flat quad on the sheet carrying a texture. Sized in mm.
  function quad(texture, { order = 3 } = {}) {
    const { w, h } = texture.userData.size;
    const geometry = new THREE.PlaneGeometry(w, h);
    geometries.push(geometry);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        depthWrite: false,
      })
    );
    mesh.renderOrder = order;
    mesh.userData.size = { w, h };
    sheet.add(mesh);
    return mesh;
  }

  // Place a quad: (x, y) is its centre unless anchor says otherwise.
  function place(mesh, x, y, { anchor = "centre", rotate = 0 } = {}) {
    const w = mesh.userData.size.w * mesh.scale.x;
    const dx = anchor === "left" ? w / 2 : anchor === "right" ? -w / 2 : 0;
    mesh.rotation.z = rotate;
    mesh.position.set(
      x + dx * Math.cos(rotate),
      y + dx * Math.sin(rotate),
      0.5
    );
    return mesh;
  }

  // Plain text, white unless given.
  function textTexture(text, em, { weight = 400, colour = tokens.ink } = {}) {
    return cached(`text-${text}-${em}-${weight}-${colour}`, (ctx) => {
      const w = measure(text, em, weight) + em * 0.3;
      const h = em * 1.3;
      if (!ctx) return { w, h };
      ctx.font = font(em, weight);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = colour;
      ctx.fillText(text, w / 2, h / 2 + em * 0.04);
      return { w, h };
    });
  }

  // Geometric tolerance symbols, drawn in a cell of side s centred at (cx, cy).
  function symbol(ctx, kind, cx, cy, s) {
    const k = s * 0.3;
    ctx.beginPath();
    if (kind === "perpendicularity") {
      ctx.moveTo(cx, cy - k);
      ctx.lineTo(cx, cy + k);
      ctx.moveTo(cx - k, cy + k);
      ctx.lineTo(cx + k, cy + k);
    } else if (kind === "flatness") {
      ctx.moveTo(cx - k, cy + k * 0.6);
      ctx.lineTo(cx + k * 0.45, cy + k * 0.6);
      ctx.lineTo(cx + k, cy - k * 0.6);
      ctx.lineTo(cx - k * 0.45, cy - k * 0.6);
      ctx.closePath();
    } else if (kind === "position") {
      ctx.arc(cx, cy, k * 0.7, 0, Math.PI * 2);
      ctx.moveTo(cx - k, cy);
      ctx.lineTo(cx + k, cy);
      ctx.moveTo(cx, cy - k);
      ctx.lineTo(cx, cy + k);
    }
    ctx.stroke();
  }

  // Feature control frame, datum letter box or boxed (basic) dimension: a row
  // of white boxed cells. Cells are text or { symbol }.
  function frameTexture(cells, { height = FRAME_H, em = FRAME_EM } = {}) {
    const key = `frame-${JSON.stringify(cells)}-${height}-${em}`;
    return cached(key, (ctx) => {
      const widths = cells.map((cell) =>
        typeof cell === "string"
          ? Math.max(height, measure(cell, em) + em * 0.9)
          : height
      );
      const pad = 0.4;
      const w = widths.reduce((a, b) => a + b, 0) + pad * 2;
      const h = height + pad * 2;
      if (!ctx) return { w, h };
      ctx.strokeStyle = tokens.ink;
      ctx.fillStyle = tokens.ink;
      ctx.lineWidth = 0.42;
      ctx.lineJoin = "round";
      ctx.strokeRect(pad, pad, w - pad * 2, height);
      let x = pad;
      cells.forEach((cell, i) => {
        if (i > 0) {
          ctx.beginPath();
          ctx.moveTo(x, pad);
          ctx.lineTo(x, pad + height);
          ctx.stroke();
        }
        const cx = x + widths[i] / 2;
        const cy = pad + height / 2;
        if (typeof cell === "string") {
          ctx.font = font(em, cell.length === 1 ? 600 : 400);
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(cell, cx, cy + em * 0.04);
        } else {
          symbol(ctx, cell.symbol, cx, cy, height);
        }
        x += widths[i];
      });
      return { w, h };
    });
  }

  // Balloon: cyan circle, white item number.
  const BALLOON = 12;
  function balloonTexture(n) {
    return cached(`balloon-${n}`, (ctx) => {
      const w = BALLOON + 1;
      if (!ctx) return { w, h: w };
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 0.5;
      ctx.fillStyle = "rgba(15, 23, 42, 1)";
      ctx.beginPath();
      ctx.arc(w / 2, w / 2, BALLOON / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tokens.ink;
      ctx.font = font(8, 600);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(String(n), w / 2, w / 2 + 0.35);
      return { w, h: w };
    });
  }

  // ---- Line-work --------------------------------------------------------
  // A pen draws a list of paths on in order, by length, so line-work appears
  // the way a drawing is drawn rather than all at once. Every pen sits on
  // the sheet, so a solid in front of the sheet hides it.
  const pens = [];
  const at = (x, y, z = 0.3) => new THREE.Vector3(x, y, z);

  function pen(colour, width, { dashed = false, dash = 3, gap = 2 } = {}) {
    const line = stroke(colour, width, dashed, {
      dashSize: dash,
      gapSize: gap,
      depthTest: true,
      depthWrite: false,
    });
    line.renderOrder = 2;
    sheet.add(line);
    const paths = [];
    let lengths = null;
    let built = null;
    const self = {
      line,
      // A path is a list of points joined end to end.
      add(points) {
        paths.push(points);
        lengths = null;
        return self;
      },
      // Draw the first `fraction` of the total length, at this opacity.
      set(fraction, opacity = 1) {
        if (!lengths) {
          lengths = paths.map((points) =>
            points
              .slice(1)
              .reduce((sum, p, i) => sum + p.distanceTo(points[i]), 0)
          );
        }
        const key = fraction.toFixed(4);
        if (key !== built) {
          built = key;
          const total = lengths.reduce((a, b) => a + b, 0);
          let left = fraction * total;
          const segments = [];
          paths.forEach((points) => {
            for (let i = 1; i < points.length && left > 1e-6; i++) {
              const a = points[i - 1];
              const b = points[i];
              const length = a.distanceTo(b);
              const along = Math.min(1, left / length);
              segments.push(a, a.clone().lerp(b, along));
              left -= length;
            }
          });
          setSegments(line, segments);
        }
        line.material.opacity = opacity * ink;
        line.visible = fraction > 0.0001 && opacity * ink > 0.001;
      },
    };
    pens.push(self);
    return self;
  }

  // Arc as a run of points, angles in degrees, centre (cx, cy).
  const arc = (cx, cy, r, from, to, steps = 24) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = lerp(from, to, i / steps) * RAD;
      return at(cx + r * Math.cos(a), cy + r * Math.sin(a));
    });
  const circle = (cx, cy, r, start = 90) => arc(cx, cy, r, start, start + 360, 48);

  // Filled triangle (arrowhead or datum triangle).
  function triangle(colour) {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(new Float32Array(9), 3)
    );
    geometries.push(geometry);
    const mesh = new THREE.Mesh(
      geometry,
      new THREE.MeshBasicMaterial({
        color: colour,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    mesh.renderOrder = 2;
    sheet.add(mesh);
    return {
      mesh,
      // Tip at (x, y), pointing along angle (degrees).
      set(x, y, angle, length = 3.6, half = 1.25) {
        const a = angle * RAD;
        const ux = Math.cos(a);
        const uy = Math.sin(a);
        const bx = x - ux * length;
        const by = y - uy * length;
        geometry.attributes.position.array.set([
          x,
          y,
          0.35,
          bx - uy * half,
          by + ux * half,
          0.35,
          bx + uy * half,
          by - ux * half,
          0.35,
        ]);
        geometry.attributes.position.needsUpdate = true;
        geometry.computeBoundingSphere();
      },
      show(opacity) {
        mesh.material.opacity = opacity * ink;
        mesh.visible = opacity * ink > 0.001;
      },
    };
  }

  const showQuad = (mesh, opacity) => {
    mesh.material.opacity = opacity * ink;
    mesh.visible = opacity * ink > 0.001;
  };

  // ---- Sheet ------------------------------------------------------------
  const fill = new THREE.Mesh(
    new THREE.PlaneGeometry(SHEET_W, SHEET_H),
    new THREE.MeshBasicMaterial({
      color: tokens.navy,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: 2,
      polygonOffsetUnits: 2,
    })
  );
  geometries.push(fill.geometry);
  sheet.add(fill);

  const W = tokens.ink;
  const C = tokens.cyan;
  const corners = (x, y) => [
    at(-x, y),
    at(x, y),
    at(x, -y),
    at(-x, -y),
    at(-x, y),
  ];
  const outerBorder = pen(W, 1.6).add(corners(SHEET_W / 2, SHEET_H / 2));
  const innerBorder = pen(W, 1.6).add(corners(IN_X, IN_Y));
  const chain = { dashed: true, dash: 7, gap: 2.5 };
  const closed = (points) => [...points, points[0]];

  // ---- End view (from the suction end) ------------------------------------
  // (z, y) in pump millimetres, y from the shaft axis.
  const E = (z, y) => at(EV.x - G * z, EV.y + G * y);
  const P = PUMP;
  const endOutline = pen(W, 1.8);
  const endHidden = pen(W, 1.2, { dashed: true, dash: 2.5, gap: 1.6 });
  const endCentres = pen(C, 1.1, chain);

  // Volute: the nozzle's inner side comes down to the spiral, the spiral
  // runs round the shaft from there to the throat, and the nozzle's outer
  // side goes back up. phi as in parts/pump.js: (y, z) = r (sin, cos).
  const nozzleIn = P.dischargeZ - P.dischargeNozzle;
  const nozzleOut = P.dischargeZ + P.dischargeNozzle;
  const nozzleTop = P.dischargeFace - P.flangeThickness;
  let lo = 0.35;
  let hi = Math.PI / 2;
  for (let i = 0; i < 40; i++) {
    const mid = (lo + hi) / 2;
    if (voluteRadius(mid) * Math.cos(mid) > nozzleIn) lo = mid;
    else hi = mid;
  }
  const phiStart = lo;
  const spiral = [E(nozzleIn, nozzleTop)];
  for (let i = 0; i <= 72; i++) {
    const phi = lerp(phiStart, Math.PI * 2, i / 72);
    const r = voluteRadius(phi);
    spiral.push(E(r * Math.cos(phi), r * Math.sin(phi)));
  }
  spiral.push(E(nozzleOut, 2), E(nozzleOut, nozzleTop));
  endOutline.add(spiral);
  // Discharge flange, seen edge-on.
  endOutline.add(
    closed([
      E(P.dischargeZ - P.dischargeFlange, nozzleTop),
      E(P.dischargeZ + P.dischargeFlange, nozzleTop),
      E(P.dischargeZ + P.dischargeFlange, P.dischargeFace),
      E(P.dischargeZ - P.dischargeFlange, P.dischargeFace),
    ])
  );
  // Suction flange, bore and holes.
  const ring = (cz, cy, r, steps = 48) =>
    Array.from({ length: steps + 1 }, (_, i) => {
      const a = (i / steps) * Math.PI * 2;
      return E(cz + r * Math.cos(a), cy + r * Math.sin(a));
    });
  endOutline.add(ring(0, 0, P.suctionFlange)).add(ring(0, 0, P.suctionBore));
  const suctionHoles = [1, 3, 5, 7].map((k) => {
    const a = (k * Math.PI) / 4;
    return [(P.suctionPcd / 2) * Math.cos(a), (P.suctionPcd / 2) * Math.sin(a)];
  });
  suctionHoles.forEach(([z, y]) => endOutline.add(ring(z, y, P.holes / 2, 24)));
  // Foot: web below the volute, then the base plate.
  const footBase = -P.axisHeight;
  const plateTop = footBase + 12;
  const webTop = -Math.sqrt(VOLUTE_DOWN ** 2 - 17 ** 2);
  endOutline.add([E(17, webTop), E(17, plateTop)]);
  endOutline.add([E(-17, webTop), E(-17, plateTop)]);
  endOutline.add(
    closed([E(-85, plateTop), E(85, plateTop), E(85, footBase), E(-85, footBase)])
  );
  // Casing and cover back flanges (Ø236), behind the volute: visible except
  // where the discharge nozzle or the foot's web stands in front.
  {
    let run = [];
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * Math.PI * 2;
      const z = P.flange * Math.cos(a);
      const y = P.flange * Math.sin(a);
      const hidden =
        (z > nozzleIn && z < nozzleOut && y > 0) || (Math.abs(z) < 17 && y < 0);
      if (hidden) {
        if (run.length > 1) endOutline.add(run);
        run = [];
      } else run.push(E(z, y));
    }
    if (run.length > 1) endOutline.add(run);
  }
  // Hidden: the impeller (Ø120) behind the suction flange.
  endHidden.add(ring(0, 0, P.impeller));
  // Centre lines: the shaft axis, the bolt circle and the discharge nozzle.
  endCentres
    .add([E(-128, 0), E(128, 0)])
    .add([E(0, -P.axisHeight - 8), E(0, P.flange + 4)])
    .add(ring(0, 0, P.suctionPcd / 2, 64))
    .add([E(P.dischargeZ, nozzleTop - 14), E(P.dischargeZ, P.dischargeFace + 8)]);

  // Cutting plane A-A: on z = 0, thick at its ends, arrows pointing the way
  // section A-A is seen (towards -z, which is to the right on the sheet).
  const cutTop = EV.y + G * P.flange + 4;
  const cutBottom = EV.y + G * footBase - 4;
  const cutPlane = pen(C, 2.6)
    .add([at(EV.x, cutTop), at(EV.x, cutTop + 7)])
    .add([at(EV.x, cutBottom), at(EV.x, cutBottom - 7)])
    .add([at(EV.x, cutTop + 7), at(EV.x + 9, cutTop + 7)])
    .add([at(EV.x, cutBottom - 7), at(EV.x + 9, cutBottom - 7)]);
  const cutArrows = [cutTop + 7, cutBottom - 7].map((y) => {
    const arrow = triangle(C);
    arrow.set(EV.x + 12.5, y, 0, 3.6, 1.6);
    return arrow;
  });
  const cutLetters = [cutTop + 7, cutBottom - 7].map((y) =>
    place(quad(textTexture("A", DIM_EM, { weight: 600 })), EV.x + 19, y)
  );

  // ---- Section A-A ----------------------------------------------------------
  // (x, y) in pump millimetres, y from the shaft axis.
  const S = (x, y) => at(SV.x + G * x, SV.y + G * y);
  const sheetXY = (x, y) => [SV.x + G * x, SV.y + G * y];
  const upper = (poly) => poly.map(([x, r]) => sheetXY(x, r));
  const lower = (poly) => poly.map(([x, r]) => sheetXY(x, -r));
  const asPath = (poly) => closed(poly.map(([x, y]) => at(x, y)));

  const casingUp = upper(casingUpper(VOLUTE_UP));
  const casingDown = lower(casingLower(VOLUTE_DOWN));
  const coverUp = upper(COVER);
  const coverDown = lower(COVER);
  const impellerUp = upper(IMPELLER);
  const impellerDown = lower(IMPELLER);
  const seals = [
    upper(SEAL_ROTATING),
    lower(SEAL_ROTATING),
    upper(SEAL_SEAT),
    lower(SEAL_SEAT),
  ];
  const shankUp = upper(SHANK);
  const shankDown = lower(SHANK);

  const sectionOutline = pen(W, 1.8);
  [casingUp, casingDown, coverUp, coverDown, impellerUp, impellerDown, ...seals]
    .forEach((poly) => sectionOutline.add(asPath(poly)));
  // Impeller vanes, beyond the cut: their tips and front edges.
  [1, -1].forEach((s) =>
    sectionOutline.add([S(-17, s * 59.5), S(2.5, s * 59.5), S(2.5, s * 18)])
  );
  // Shaft (not sectioned), from its back end to the impeller nut.
  const shaftProfile = [
    [-100, 10], [-99, 11], [-76, 11], [-76, 12], [-24, 12], [-24, 10],
    [16, 10],
  ];
  sectionOutline.add([
    ...shaftProfile.map(([x, r]) => S(x, r)),
    ...shaftProfile.slice().reverse().map(([x, r]) => S(x, -r)),
    S(-100, 10),
  ]);
  [-76, -24].forEach((x) => sectionOutline.add([S(x, 12), S(x, -12)]));
  // Impeller nut (not sectioned): hex seen across its corners.
  const nutCorner = P.nutAcrossFlats / Math.sqrt(3);
  sectionOutline.add(
    closed([
      S(P.nutBack, nutCorner),
      S(P.nutFront, nutCorner),
      S(P.nutFront, -nutCorner),
      S(P.nutBack, -nutCorner),
    ])
  );
  [nutCorner / 2, -nutCorner / 2].forEach((y) =>
    sectionOutline.add([S(P.nutBack, y), S(P.nutFront, y)])
  );
  // Cover bolts (not sectioned), revolved into the plane at the PCD.
  const headFront = P.coverFlangeBack - P.gap;
  const headBack = headFront - P.boltHead;
  const boltCorner = P.boltAcrossFlats / Math.sqrt(3);
  [1, -1].forEach((s) => {
    sectionOutline.add(
      closed([
        S(headBack, s * (BOLT_R - boltCorner)),
        S(headFront, s * (BOLT_R - boltCorner)),
        S(headFront, s * (BOLT_R + boltCorner)),
        S(headBack, s * (BOLT_R + boltCorner)),
      ])
    );
    [BOLT_R - boltCorner / 2, BOLT_R + boltCorner / 2].forEach((r) =>
      sectionOutline.add([S(headBack, s * r), S(headFront, s * r)])
    );
    sectionOutline.add([
      S(headFront, s * (BOLT_R - 5)),
      S(P.boltTip, s * (BOLT_R - 5)),
      S(P.boltTip, s * (BOLT_R + 5)),
      S(headFront, s * (BOLT_R + 5)),
    ]);
  });
  const sectionCentre = pen(C, 1.1, chain).add([S(-108, 0), S(88, 0)]);

  // Hatching: one direction and spacing per part, as a drawing would.
  // The bolt shanks are cut out of the flanges they pass through.
  const hatch = pen(W, 0.9);
  const addHatch = (polys, angle, spacing) =>
    hatchLines(polys, angle, spacing).forEach(([a, b]) =>
      hatch.add([at(a[0], a[1], 0.25), at(b[0], b[1], 0.25)])
    );
  addHatch([casingUp, shankUp], 45, 2.6);
  addHatch([casingDown, shankDown], 45, 2.6);
  addHatch([coverUp, shankUp], -45, 2.6);
  addHatch([coverDown, shankDown], -45, 2.6);
  addHatch([impellerUp], 30, 1.6);
  addHatch([impellerDown], 30, 1.6);
  seals.forEach((poly) => addHatch([poly], 45, 1.2));

  const sectionLabel = place(
    quad(textTexture("SECTION A-A", DIM_EM, { weight: 600 })),
    SV.x + 2,
    EV.y + G * footBase - 35
  );

  // Projection lines between the views, at the heights both views share.
  const projection = pen(C, 1.1, { dashed: true, dash: 2.5, gap: 2 });
  const pLeft = EV.x + G * P.flange + 3;
  const pRight = SV.x + G * P.coverBack - 3;
  [P.flange, P.suctionFlange, -P.suctionFlange, -P.flange].forEach((y) =>
    projection.add([at(pLeft, EV.y + G * y), at(pRight, EV.y + G * y)])
  );

  // ---- Dimensions -------------------------------------------------------
  // A linear dimension between two feature points a and b (sheet coords),
  // with the dimension line offset along `side` (a unit vector away from the
  // part) to `reach`. Extension lines grow from the feature outwards, then
  // the dimension line runs out from the middle to both arrows.
  function dimension({ a, b, side, reach, value, boxed = false, gap = 2 }) {
    const extension = pen(C, 1.1);
    const line = pen(C, 1.3);
    const vertical = Boolean(side.x);
    const onLine = (p, beyond) =>
      vertical
        ? at(reach + side.x * beyond, p.y)
        : at(p.x, reach + side.y * beyond);
    const ends = [a, b].map((p) => ({
      from: at(p.x + side.x * gap, p.y + side.y * gap),
      foot: onLine(p, 0),
      past: onLine(p, 3),
    }));
    ends.forEach((end) => extension.add([end.from, end.past]));
    const mid = ends[0].foot.clone().lerp(ends[1].foot, 0.5);
    line.add([mid, ends[0].foot]).add([mid, ends[1].foot]);
    const arrows = ends.map(() => triangle(C));
    const along = (i) => {
      const other = ends[1 - i].foot;
      const self_ = ends[i].foot;
      return (Math.atan2(self_.y - other.y, self_.x - other.x) * 180) / Math.PI;
    };
    const texture = boxed
      ? frameTexture([value], { height: DIM_EM * 1.15, em: DIM_EM * 0.85 })
      : textTexture(value, DIM_EM);
    const label = quad(texture);
    const offset = label.userData.size.h / 2;
    place(
      label,
      vertical ? reach + side.x * (offset + 0.5) : mid.x,
      vertical ? mid.y : reach + side.y * (offset - 0.6),
      { rotate: vertical ? Math.PI / 2 : 0 }
    );
    return {
      set({ extension: e, line: l, value: v }) {
        extension.set(e);
        line.set(l);
        arrows.forEach((arrow, i) => {
          arrow.set(ends[i].foot.x, ends[i].foot.y, along(i));
          arrow.show(l >= 0.98 ? 1 : 0);
        });
        showQuad(label, v);
      },
    };
  }

  // A leader from a point on the drawing to a note: the arrow on the part,
  // a straight run out, then a short shoulder into the note.
  function leaderNote({ tip, elbow, text, anchor = "left", frame = null }) {
    const shoulder = anchor === "left" ? 5 : -5;
    const line = pen(C, 1.3).add([
      at(tip.x, tip.y),
      at(elbow.x, elbow.y),
      at(elbow.x + shoulder, elbow.y),
    ]);
    const arrow = triangle(C);
    arrow.set(
      tip.x,
      tip.y,
      (Math.atan2(tip.y - elbow.y, tip.x - elbow.x) * 180) / Math.PI
    );
    const note = place(
      quad(textTexture(text, DIM_EM)),
      elbow.x + shoulder + (anchor === "left" ? 1 : -1),
      elbow.y,
      { anchor }
    );
    const extra = frame
      ? place(quad(frameTexture(frame)), elbow.x + shoulder + 1, elbow.y - FRAME_H - 1.5, {
          anchor: "left",
        })
      : null;
    return {
      extra,
      set({ line: l, value: v }) {
        line.set(l);
        arrow.show(l >= 0.98 ? 1 : 0);
        showQuad(note, v);
      },
    };
  }

  const baseY = EV.y + G * footBase;
  const d282 = dimension({
    a: E(85, footBase),
    b: E(P.dischargeZ + P.dischargeFlange, P.dischargeFace),
    side: { x: -1, y: 0 },
    reach: EV.x - G * (P.dischargeZ + P.dischargeFlange) - 12,
    value: "282",
  });
  const d132 = dimension({
    a: E(-85, footBase),
    b: E(-128, 0),
    side: { x: 1, y: 0 },
    reach: EV.x + G * P.flange + 9,
    value: "132",
  });
  const d87 = dimension({
    a: E(P.dischargeZ, P.dischargeFace + 8),
    b: E(0, P.flange + 4),
    side: { x: 0, y: 1 },
    reach: EV.y + G * P.dischargeFace + 14,
    value: "87",
  });
  const dirA = 238 * RAD;
  const d165 = leaderNote({
    tip: {
      x: EV.x - G * P.suctionFlange * Math.cos(dirA),
      y: EV.y + G * P.suctionFlange * Math.sin(dirA),
    },
    elbow: { x: EV.x - 40, y: baseY + 12 },
    text: "Ø165",
    anchor: "right",
  });
  // 4× Ø18 on a 125 PCD: leader from the top right hole (z < 0, y > 0).
  const hole = suctionHoles.find(([z, y]) => z < 0 && y > 0);
  const holeTip = {
    x: EV.x - G * hole[0] + (G * P.holes) / 2 * Math.SQRT1_2,
    y: EV.y + G * hole[1] + (G * P.holes) / 2 * Math.SQRT1_2,
  };
  const d18 = leaderNote({
    tip: holeTip,
    elbow: { x: EV.x + 30, y: EV.y + G * P.dischargeFace + 18 },
    text: "4× Ø18 PCD 125",
    frame: [{ symbol: "position" }, "Ø0.5", "B", "A"],
  });
  const positionFrame = d18.extra;
  const d180 = dimension({
    a: S(P.shaftBack, 0),
    b: S(P.suctionFace, -P.suctionFlange),
    side: { x: 0, y: -1 },
    reach: baseY - 13,
    value: "180",
  });
  const d20 = leaderNote({
    tip: { x: SV.x + G * -4, y: SV.y + G * (P.seat + P.gap) },
    elbow: { x: SV.x - 32, y: SV.y + 44 },
    text: "Ø20 H7",
    anchor: "right",
  });

  // ---- Datums and frames ------------------------------------------------
  // Datum A: the foot's underside, in the end view.
  const aX = EV.x - 30;
  const datumALeader = pen(W, 1.3).add([at(aX, baseY - 3), at(aX, baseY - 8)]);
  const datumATriangle = triangle(W);
  datumATriangle.set(aX, baseY - 3.2, -90, 3.2, 2);
  const datumABox = place(quad(frameTexture(["A"])), aX, baseY - 8 - FRAME_H / 2 - 0.4);

  // Flatness of the foot's underside.
  const flatX = EV.x + 32;
  const flatY = baseY - 10;
  const flatLeader = pen(C, 1.3).add([
    at(flatX + 9, flatY),
    at(flatX, flatY),
    at(flatX, baseY - 3.4),
  ]);
  const flatArrow = triangle(C);
  flatArrow.set(flatX, baseY, 90);
  const flatFrame = place(
    quad(frameTexture([{ symbol: "flatness" }, "0.1"])),
    flatX + 9,
    flatY,
    { anchor: "left" }
  );

  // Datum B: the suction flange face, in the section.
  const faceX = SV.x + G * P.suctionFace;
  const bY = SV.y + G * 52;
  const datumBLeader = pen(W, 1.3).add([at(faceX + 3.2, bY), at(faceX + 10, bY)]);
  const datumBTriangle = triangle(W);
  datumBTriangle.set(faceX + 3.2, bY, 0, 3.2, 2);
  const datumBBox = place(quad(frameTexture(["B"])), faceX + 10, bY, {
    anchor: "left",
  });

  // Perpendicularity of the suction flange face to A.
  const perpY = SV.y - G * 50;
  const perpLeader = pen(C, 1.3).add([at(faceX + 3.4, perpY), at(faceX + 10, perpY)]);
  const perpArrow = triangle(C);
  perpArrow.set(faceX, perpY, 180);
  const perpFrame = place(
    quad(frameTexture([{ symbol: "perpendicularity" }, "0.1", "A"])),
    faceX + 10,
    perpY,
    { anchor: "left" }
  );

  // ---- Balloons ---------------------------------------------------------
  // On the section, where every part can be seen: a dot on the part, a
  // leader out to the balloon. Items as in the bill of materials.
  const balloonSpecs = [
    { n: 1, from: [70, -70], x: 70, y: -26 },
    { n: 2, from: [-19, 50], x: 60, y: 120 },
    { n: 3, from: [22, 4], x: 78, y: 120 },
    { n: 4, from: [-40, 16], x: -4, y: 46 },
    { n: 5, from: [-38, 110], x: 42, y: 120 },
    { n: 6, from: [-90, -10], x: -1, y: 14 },
    { n: 7, from: [-48, BOLT_R + 4], x: -2, y: 92 },
  ];
  const balloons = balloonSpecs.map((spec) => {
    const [fx, fy] = sheetXY(...spec.from);
    const bx = SV.x + (spec.x - 40) * BALLOON_K;
    const by = SV.y + (spec.y - 30) * BALLOON_K;
    const dx = bx - fx;
    const dy = by - fy;
    const length = Math.hypot(dx, dy);
    const reach = (length - BALLOON / 2) / length;
    const leader = pen(C, 1.3)
      .add([at(fx, fy), at(fx + dx * reach, fy + dy * reach)]);
    const dot = pen(C, 2.2).add(circleAt(fx, fy, 0.7));
    const mark = place(quad(balloonTexture(spec.n), { order: 4 }), bx, by);
    return { leader, dot, mark };
  });
  function circleAt(cx, cy, r) {
    return Array.from({ length: 13 }, (_, i) => {
      const a = (i / 12) * Math.PI * 2;
      return at(cx + r * Math.cos(a), cy + r * Math.sin(a));
    });
  }

  // ---- Title block ------------------------------------------------------
  // Bottom right, inside the border: the bill of materials over the
  // tolerance row and the title row. The bill of materials is narrower
  // than the title block, so section A-A keeps its room.
  const TB = { right: IN_X, bottom: -IN_Y, width: 220 };
  const tbLeft = TB.right - TB.width;
  const ROW = 11; // bill of materials row height
  const TALL = 20; // tolerance and title rows
  const bomLeft = TB.right - 116;
  const bomBottom = TB.bottom + TALL * 2;
  const bomTop = bomBottom + ROW * BOM_ROWS;
  const colItem = 16;
  const colQty = 16;
  const table = pen(W, 1.3);
  const hLine = (y, left = bomLeft) => table.add([at(left, y), at(TB.right, y)]);
  const vLine = (x, y1, y2) => table.add([at(x, y1), at(x, y2)]);
  // Outline first, then rows top to bottom, then the column rules.
  table.add([
    at(tbLeft, TB.bottom),
    at(tbLeft, bomBottom),
    at(bomLeft, bomBottom),
    at(bomLeft, bomTop),
    at(TB.right, bomTop),
  ]);
  for (let i = 1; i < BOM_ROWS; i++) hLine(bomTop - ROW * i);
  hLine(bomBottom);
  hLine(TB.bottom + TALL, tbLeft);
  vLine(bomLeft + colItem, bomTop, bomBottom);
  vLine(TB.right - colQty, bomTop, bomBottom);
  const tolSplit = [tbLeft + 84, tbLeft + 148];
  tolSplit.forEach((x) => vLine(x, bomBottom, TB.bottom + TALL));
  const titleSplit = [tbLeft + 96, TB.right - 38];
  titleSplit.forEach((x) => vLine(x, TB.bottom + TALL, TB.bottom));

  // Labelled cells: small grey label at the top left, value below.
  // Shrink a quad that would overrun its cell.
  function fit(mesh, width) {
    const { w } = mesh.userData.size;
    if (w > width) mesh.scale.setScalar(width / w);
    return mesh;
  }

  // Bill of materials rows: header at the bottom, items above it (item 1
  // nearest the header), as a SolidWorks BOM table sits on a title block.
  const descWidth = 116 - colItem - colQty - 4;
  const bomRows = [
    { cells: ["ITEM", "DESCRIPTION", "QTY"], em: LABEL_EM },
    { cells: ["1", "CASING", "1"] },
    { cells: ["2", "IMPELLER Ø120", "1"] },
    { cells: ["3", "NUT M16", "1"] },
    { cells: ["4", "MECH. SEAL Ø24", "1"] },
    { cells: ["5", "BACK COVER", "1"] },
    { cells: ["6", "SHAFT", "1"] },
    { cells: ["7", "HEX BOLT M10", "8"] },
  ].map((row, i) => {
    const y = bomBottom + ROW * i + ROW / 2;
    const xs = [
      bomLeft + colItem / 2,
      (bomLeft + colItem + TB.right - colQty) / 2,
      TB.right - colQty / 2,
    ];
    const colour = i === 0 ? tokens.muted : tokens.ink;
    return row.cells.map((text, j) =>
      place(
        fit(quad(textTexture(text, row.em ?? TABLE_EM, { colour })), j === 1 ? descWidth : colItem - 2),
        xs[j],
        y
      )
    );
  });

  function cell(label, value, left, bottom, height, width) {
    const labelQuad = place(
      quad(textTexture(label, LABEL_EM, { colour: tokens.muted })),
      left + 1.5,
      bottom + height - LABEL_EM * 0.75,
      { anchor: "left" }
    );
    const valueQuad = value
      ? place(
          fit(quad(textTexture(value, VALUE_EM, { weight: 600 })), width - 4),
          left + 2,
          bottom + height * 0.34,
          { anchor: "left" }
        )
      : null;
    return [labelQuad, valueQuad].filter(Boolean);
  }
  const tolY = TB.bottom + TALL;
  const projectionSymbol = (() => {
    const texture = cached("first-angle", (ctx) => {
      const w = 34;
      const h = 13;
      if (!ctx) return { w, h };
      ctx.strokeStyle = tokens.ink;
      ctx.lineWidth = 0.45;
      // First-angle: the cone's side view with its small end to the left,
      // and the end view (two circles) to its right.
      ctx.beginPath();
      ctx.moveTo(3, h / 2 - 2.4);
      ctx.lineTo(15, h / 2 - 5);
      ctx.lineTo(15, h / 2 + 5);
      ctx.lineTo(3, h / 2 + 2.4);
      ctx.closePath();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(25, h / 2, 5, 0, Math.PI * 2);
      ctx.moveTo(27.4, h / 2);
      ctx.arc(25, h / 2, 2.4, 0, Math.PI * 2);
      ctx.stroke();
      return { w, h };
    });
    return place(quad(texture), tolSplit[1] + 3, tolY + TALL * 0.36, {
      anchor: "left",
    });
  })();
  const tolerances = [
    ...cell("GENERAL TOLERANCES", "ISO 2768-m", tbLeft, tolY, TALL, tolSplit[0] - tbLeft),
    ...cell("TOLERANCING", "ISO 8015", tolSplit[0], tolY, TALL, tolSplit[1] - tolSplit[0]),
    ...cell("PROJECTION", null, tolSplit[1], tolY, TALL, TB.right - tolSplit[1]),
    projectionSymbol,
  ];
  const titleRow = [
    ...cell("TITLE", "CENTRIFUGAL PUMP", tbLeft, TB.bottom, TALL, titleSplit[0] - tbLeft),
    ...cell("SHEET", "A3 · 1:2 · REV A", titleSplit[0], TB.bottom, TALL, titleSplit[1] - titleSplit[0]),
    ...cell("NO.", "1 OF 1", titleSplit[1], TB.bottom, TALL, TB.right - titleSplit[1]),
  ];

  // ---- Apply ------------------------------------------------------------
  const target = new THREE.Vector3(
    0,
    SHOWCASE_SHEET.y,
    SHOWCASE_SHEET.z
  ).multiplyScalar(SHOWCASE_ZOOM);
  const storyTarget = new THREE.Vector3(0, SHEET_Y, 0);
  let time = 0;
  let showcaseOn = false;
  let spin = 0;

  // The large model sits in front of the sheet's plane, so it never cuts
  // through the sheet as the sheet arrives.
  const bigAt = new THREE.Vector3(0, SHEET_Y - 4, 130);
  const isoAt = new THREE.Vector3(ISO.x, SHEET_Y + ISO.y, ISO.z);

  function apply() {
    const p = paramsAt(showcaseOn ? END : time);

    object.scale.setScalar(showcaseOn ? SHOWCASE_ZOOM : 1);

    // Pump.
    if (showcaseOn) {
      // The isometric view's spot on the sheet, in the sheet's own axes
      // (right, up along the lean, out of the sheet towards the camera).
      const lean = SHOWCASE_SHEET.lean;
      const k = SHOWCASE_SHEET.scale;
      body.position.set(
        SHOWCASE_MODEL.at.x * k,
        SHOWCASE_SHEET.y + Math.cos(lean) * SHOWCASE_MODEL.at.y * k - Math.sin(lean) * SHOWCASE_MODEL.standOff,
        SHOWCASE_SHEET.z + Math.sin(lean) * SHOWCASE_MODEL.at.y * k + Math.cos(lean) * SHOWCASE_MODEL.standOff
      );
      body.scale.setScalar(SHOWCASE_MODEL.scale);
      body.rotation.set(0, spin, 0, "XYZ");
    } else {
      body.position.copy(bigAt).lerp(isoAt, p.move);
      body.scale.setScalar(lerp(BIG, ISO.scale, p.move));
      body.rotation.set(ISO_TIP, ISO_TURN + 0.1 * p.drift, 0, "XYZ");
    }

    // Sheet.
    if (showcaseOn) {
      sheet.position.set(0, SHOWCASE_SHEET.y, SHOWCASE_SHEET.z);
      sheet.rotation.x = SHOWCASE_SHEET.lean;
      sheet.scale.setScalar(SHOWCASE_SHEET.scale);
    } else {
      sheet.position.set(0, SHEET_Y, 0);
      sheet.rotation.x = 0;
      sheet.scale.setScalar(1);
    }
    ink = showcaseOn ? SHOWCASE_DIM : 1;
    fill.material.opacity = p.fill;
    fill.visible = p.fill > 0.001;

    outerBorder.set(p.outer);
    innerBorder.set(p.inner);
    endOutline.set(p.endOutline);
    endHidden.set(p.endHidden);
    endCentres.set(p.endCentres);
    cutPlane.set(p.cutPlane);
    cutArrows.forEach((arrow) => arrow.show(p.cutPlane >= 0.98 ? 1 : 0));
    cutLetters.forEach((mesh) => showQuad(mesh, p.cutLetters));
    projection.set(p.projection, p.projectionFade);
    sectionOutline.set(p.sectionOutline);
    sectionCentre.set(p.sectionCentre);
    hatch.set(p.hatch, 0.55);
    showQuad(sectionLabel, p.sectionLabel);

    d282.set(p.d282);
    d132.set(p.d132);
    d87.set(p.d87);
    d165.set(p.d165);
    d18.set(p.d18);
    d180.set(p.d180);
    d20.set(p.d20);

    datumALeader.set(p.datumA.leader);
    datumATriangle.show(p.datumA.leader > 0 ? 1 : 0);
    showQuad(datumABox, p.datumA.box);
    flatLeader.set(p.flatness.leader);
    flatArrow.show(p.flatness.leader >= 0.98 ? 1 : 0);
    showQuad(flatFrame, p.flatness.box);
    datumBLeader.set(p.datumB.leader);
    datumBTriangle.show(p.datumB.leader > 0 ? 1 : 0);
    showQuad(datumBBox, p.datumB.box);
    perpLeader.set(p.perpendicularity.leader);
    perpArrow.show(p.perpendicularity.leader >= 0.98 ? 1 : 0);
    showQuad(perpFrame, p.perpendicularity.box);
    showQuad(positionFrame, p.position);

    balloons.forEach((balloon, i) => {
      const state = p.balloons[i];
      balloon.leader.set(state.leader);
      balloon.dot.set(state.leader > 0 ? 1 : 0);
      showQuad(balloon.mark, state.mark);
    });

    table.set(p.table);
    bomRows.forEach((row, i) =>
      row.forEach((mesh) => showQuad(mesh, p.rows[i]))
    );
    tolerances.forEach((mesh) => showQuad(mesh, p.tolerances));
    titleRow.forEach((mesh) => showQuad(mesh, p.title));
  }

  function update(t) {
    time = t;
    apply();
  }

  // Showcase view, independent of scene time: the story ends on the sheet,
  // so the showcase brings the finished pump off the sheet to turn in front
  // of it, with the completed sheet fixed and dimmed behind it.
  function view({ spin: angle, showcase }) {
    const on = showcase > 0.5;
    spin = angle;
    if (on !== showcaseOn) {
      showcaseOn = on;
      apply();
    } else if (on) {
      body.rotation.set(0, spin, 0, "XYZ");
    }
  }

  return {
    object,
    update,
    view,
    end: END,
    camera: {
      target,
      distance: 730,
      elevation: 3 * RAD,
      // Near head-on, swinging ±5° over 15 s.
      swing: 5 * RAD,
      period: 15,
      // No floor in the story either: the sheet stands alone.
      at: () => ({ target: storyTarget, floor: 0 }),
      // Showcase: a higher, isometric-style view; one full turn in 24 s.
      showcaseElevation: 30 * RAD,
      showcaseDistance: 900 * SHOWCASE_ZOOM,
      // The floor is hidden: with no model standing on it, it adds nothing.
      showcaseFloor: 0,
      spinPeriod: 24,
      // Start the turn from the isometric view's pose, suction flange forward.
      showcaseSpin: ISO_TURN,
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
      geometries.forEach((geometry) => geometry.dispose());
      pens.forEach((p) => p.line.geometry.dispose());
      skin.dispose();
      edgeInk.dispose();
    },
  };
}
