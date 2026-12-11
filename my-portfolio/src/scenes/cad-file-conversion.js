// CAD file conversion scroll scene: a five-bend sheet-metal chassis travels
// through two format gates. Past the STEP gate one face (the vented back
// flange) is missing; it is flagged and patched. The chassis unfolds, return
// lip first and then the four sides; past the DXF gate it is a flat pattern,
// traced once by a laser point, and the conversion note arrives. Every value
// is a function of t, so the scene can be scrubbed in either direction.
//
// The chassis holds the centre of the stage. Travel is shown by what passes
// it: the gates, and the ticks on a pair of conveyor rails under the part.
// The part itself is in parts/chassis.js.
//
// Timeline (seconds; the story ends at 12.5, as the About reel expects):
//   0.0  folded silver chassis, ".SLDPRT"
//   3.5  STEP gate sweeps through; behind it the back flange is missing and
//        outlined in dashed cyan; label becomes ".STEP"
//   6.9  "Missing face" callout; the flange is patched; "Patched"
//  10.0  return lip unfolds, then the four side flanges
//  10.9  DXF gate sweeps through and leaves white line-work, ".DXF"; laser
//        point traces the outline; conversion note ticks its two rows

import { stroke, setSegments, setPath } from "./lines";
import { METAL, metal, edgeInk } from "./finish";
import {
  createChassis,
  cutPieces,
  segmentsAbove,
  HEIGHT,
  DEPTH,
  LENGTH,
  FLAT,
} from "./parts/chassis";

const HALF = LENGTH / 2;

// Gates: a frame across the direction of travel, wide enough for the flat
// pattern.
const GATE_WIDTH = 136;
const GATE_HEIGHT = 64;
const SPEED = 100; // mm per second: how fast the gates and rail ticks pass
const STEP_AT = 4.0; // time the STEP gate crosses the middle of the chassis
const DXF_AT = 11.6;
// A cut face stops this far behind the gate plane, so the two never share a
// plane and flicker.
const BEHIND = 0.6;

// Conveyor rails, either side of the flat pattern.
const RAIL_Z = 82;
const RAIL_REACH = 130;
const TICK_PITCH = 26;
const TICK_LENGTH = 7;

// World units per millimetre. With the camera distances below, this keeps
// the flat pattern inside the canvas and the floor's fade inside it too.
const SCALE = 0.7;
// Labels, the note and the laser are sized for the old 0.75 scale; this keeps
// them the same size on screen.
const UI = 0.75 / SCALE;
// Showcase only: how far the turning chassis moves left, in millimetres, so
// it clears the conversion note.
const SHOWCASE_SHIFT = 26;
const RAD = Math.PI / 180;
const AZIMUTH = 28 * RAD; // story view: from the front right
const ELEVATION = 26 * RAD;
const SHOWCASE_ELEVATION = 30 * RAD;

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;

// Opacity of a gate at position x: it fades in and out at the ends of the
// run, inside the reach of the floor.
const gateFade = (x) => 1 - ramp(Math.abs(x), 96, 130);

// The back flange's x extent (between the corner reliefs).
const BACK_X = HALF - 4;

export function paramsAt(t) {
  const stepGate = (STEP_AT - t) * SPEED;
  const dxfGate = (DXF_AT - t) * SPEED;
  const patch = easeInOut(ramp(t, 7.9, 8.5));
  // Right-hand end of the back flange. The STEP gate removes it as it passes
  // (from the right, the end that goes through first); the patch fills it
  // back in from the left.
  const backEnd = t < 7 ? stepGate - BEHIND : lerp(-BACK_X, BACK_X + 1, patch);
  return {
    travel: t * SPEED,
    stepGate,
    dxfGate,
    backEnd,
    // Outline of the missing face, from this x to the right-hand end.
    missingFrom: clamp(stepGate, -BACK_X, BACK_X),
    missing: ramp(t, 3.5, 3.65) * (1 - ramp(t, 9.0, 9.5)),
    patched: patch >= 1, // the dashed outline turns solid
    // Edge lines firm up as the part passes the STEP gate.
    edges: lerp(0.6, 1, ramp(t, 3.5, 4.5)),
    extension: t < STEP_AT ? ".SLDPRT" : t < DXF_AT ? ".STEP" : ".DXF",
    // The label dips out and back as it changes.
    extensionOn:
      1 -
      (1 - Math.abs(clamp((t - STEP_AT) / 0.2, -1, 1))) -
      (1 - Math.abs(clamp((t - DXF_AT) / 0.2, -1, 1))),
    callout: easeOut(ramp(t, 6.9, 7.4)) * (1 - ramp(t, 9.6, 10.1)),
    calloutText: t < 8.5 ? "Missing face" : "Patched",
    // Unfold: the return lip first, then the four sides (1 folded, 0 flat).
    ret: 1 - easeInOut(ramp(t, 10.0, 10.4)),
    sides: 1 - easeInOut(ramp(t, 10.35, 10.85)),
    // Right-hand end of the solid, and left-hand end of the flat line-work.
    solidEnd: dxfGate - BEHIND,
    outlineFrom: dxfGate,
    // The trace starts on the right, behind the gate, and finishes inside
    // the last pane so the scene rests on a complete outline.
    trace: easeInOut(ramp(t, 11.75, 12.45)),
    laser: ramp(t, 11.65, 11.75),
    note: easeOut(ramp(t, 11.3, 11.8)),
    ticked: t >= 12.2 ? 2 : t >= 11.85 ? 1 : 0,
    rails: 1,
  };
}

// Landing loop: the finished, folded chassis and its ticked conversion note.
const SHOWCASE = {
  travel: 0,
  stepGate: 1e4,
  dxfGate: 1e4,
  backEnd: 1e4,
  missingFrom: BACK_X,
  missing: 0,
  patched: true,
  edges: 1,
  extension: ".STEP",
  extensionOn: 0,
  callout: 0,
  calloutText: "Patched",
  ret: 1,
  sides: 1,
  solidEnd: 1e4,
  outlineFrom: 1e4,
  trace: 0,
  laser: 0,
  note: 1,
  ticked: 2,
  rails: 0,
};

export function create({ THREE, tokens, fontFamily }) {
  // object: everything. body: the chassis, which turns in the showcase. The
  // gates, rails, labels and conversion note stay on object.
  const object = new THREE.Group();
  object.scale.setScalar(SCALE);
  const body = new THREE.Group();
  object.add(body);
  const textures = new Map();

  // A sprite compiled without a map ignores one assigned later unless the
  // material is flagged for recompilation.
  function setMap(material, texture) {
    if (material.map === texture) return;
    material.map = texture;
    material.needsUpdate = true;
  }

  function cached(key, width, height, draw) {
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    draw(c.getContext("2d"));
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(key, texture);
    return texture;
  }

  // White label on a navy plate, so it reads over a gate and the floor.
  const labelTexture = (text) =>
    cached(`label-${text}`, 384, 96, (ctx) => {
      ctx.font = `400 40px ${fontFamily}`;
      const width = ctx.measureText(text).width + 44;
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.roundRect(192 - width / 2, 10, width, 76, 14);
      ctx.fill();
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = tokens.ink;
      ctx.fillText(text, 192, 50);
    });

  function label(text) {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: text ? labelTexture(text) : null,
        transparent: true,
        depthTest: false,
      })
    );
    sprite.scale.set(52 * UI, 13 * UI, 1);
    sprite.renderOrder = 3;
    return sprite;
  }

  // ---- Chassis ----------------------------------------------------------
  // Two meshes: the back flange (the face the STEP export drops) and the
  // rest. Each is rebuilt only when its folds or its cut move.
  const chassis = createChassis(THREE);
  // Zinc-plated sheet, brushed silver, shaded with edges (scenes/finish.js).
  // A little more self-light, so a flange's outer face does not go dark as
  // it swings down towards the floor during the unfold.
  const skin = metal(THREE, METAL.silver, { emissiveIntensity: 0.14 });
  const edgeMaterial = edgeInk(THREE, { transparent: true });

  function makeSolid() {
    const mesh = new THREE.Mesh(new THREE.BufferGeometry(), skin);
    const edges = new THREE.LineSegments(new THREE.BufferGeometry(), edgeMaterial);
    body.add(mesh, edges);
    let built = null;
    return {
      set(key, make) {
        if (key === built) return;
        built = key;
        const { positions, normals, edges: lines } = make();
        mesh.geometry.dispose();
        edges.geometry.dispose();
        const g = new THREE.BufferGeometry();
        g.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
        g.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
        mesh.geometry = g;
        const e = new THREE.BufferGeometry();
        e.setAttribute("position", new THREE.Float32BufferAttribute(lines, 3));
        edges.geometry = e;
        mesh.visible = positions.length > 0;
        edges.visible = lines.length > 0;
      },
      fade(opacity) {
        edges.visible = edges.visible && opacity > 0.001;
      },
      dispose() {
        mesh.geometry.dispose();
        edges.geometry.dispose();
      },
    };
  }
  const mainSolid = makeSolid();
  const backSolid = makeSolid();

  let builtFolds = null;
  let placed = null;
  function setChassis(p) {
    const foldKey = `${p.sides.toFixed(4)}:${p.ret.toFixed(4)}`;
    if (foldKey !== builtFolds) {
      builtFolds = foldKey;
      placed = chassis.layout({ sides: p.sides, ret: p.ret }).placed;
    }
    const main = Math.min(p.solidEnd, 1e3);
    const back = Math.min(p.solidEnd, p.backEnd, 1e3);
    mainSolid.set(`${foldKey}|${main.toFixed(2)}`, () =>
      cutPieces(placed.filter((x) => x.part === "main"), main)
    );
    backSolid.set(`${foldKey}|${back.toFixed(2)}`, () =>
      cutPieces(placed.filter((x) => x.part === "back"), back)
    );
  }

  // Flat-pattern line-work: white cut edges, dashed cyan bend lines. Drawn
  // behind the DXF gate.
  const pattern = chassis.flatPattern();
  const outline = stroke(tokens.ink, 2);
  outline.renderOrder = 2;
  const bends = stroke(tokens.cyan, 2, true);
  bends.renderOrder = 2;
  body.add(outline, bends);
  let builtOutline = null;
  function setOutline(from) {
    const key = from < FLAT.x + 1 ? from.toFixed(2) : "none";
    if (key === builtOutline) return;
    builtOutline = key;
    if (key === "none") {
      setSegments(outline, []);
      setSegments(bends, []);
      return;
    }
    setSegments(outline, segmentsAbove(pattern.cuts, from));
    setSegments(bends, segmentsAbove(pattern.bends, from));
  }

  // Outline of the missing back flange: dashed while it is missing, solid
  // once it has been patched. Drawn on the flange's outer face.
  const face = chassis.backFace();
  const missingDashed = stroke(tokens.cyan, 2.5, true);
  const missingSolid = stroke(tokens.cyan, 2.5);
  missingDashed.renderOrder = 2;
  missingSolid.renderOrder = 2;
  body.add(missingDashed, missingSolid);
  let builtMissing = null;
  function setMissing(from) {
    const key = from.toFixed(3);
    if (key === builtMissing) return;
    builtMissing = key;
    const at = (x, y) => new THREE.Vector3(x, y, face.z);
    const points = [at(from, face.y0), at(face.x1, face.y0), at(face.x1, face.y1), at(from, face.y1)];
    if (from <= face.x0 + 0.05) points.push(at(from, face.y0));
    setPath(missingDashed, points);
    setPath(missingSolid, points);
  }

  // ---- Laser trace ------------------------------------------------------
  // Once round the outside of the flat pattern, from the front lip's
  // right-hand corner, following the DXF gate from right to left.
  const corners = pattern.perimeter;
  const legs = corners.slice(1).map((point, i) => point.distanceTo(corners[i]));
  const perimeter = legs.reduce((sum, leg) => sum + leg, 0);

  const trace = stroke(tokens.cyan, 3);
  trace.renderOrder = 3;
  body.add(trace);
  const laser = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: cached("laser", 64, 64, (ctx) => {
        ctx.fillStyle = "#a5f3fc";
        ctx.beginPath();
        ctx.arc(32, 32, 26, 0, Math.PI * 2);
        ctx.fill();
      }),
      transparent: true,
      depthTest: false,
    })
  );
  laser.scale.set(5 * UI, 5 * UI, 1);
  laser.renderOrder = 4;
  body.add(laser);

  function setTrace(fraction) {
    let left = fraction * perimeter;
    const points = [corners[0].clone()];
    for (let i = 0; i < legs.length && left > 0; i++) {
      const along = Math.min(1, left / legs[i]);
      points.push(corners[i].clone().lerp(corners[i + 1], along));
      left -= legs[i];
    }
    setPath(trace, points);
    laser.position.copy(points[points.length - 1]);
  }

// ---- Gates ------------------------------------------------------------
  function makeGate(name) {
    const group = new THREE.Group();
    const half = GATE_WIDTH / 2;
    const frame = new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(
        [
          [0, -half],
          [0, half],
          [GATE_HEIGHT, half],
          [GATE_HEIGHT, -half],
        ].map(([y, z]) => new THREE.Vector3(0, y, z))
      ),
      new THREE.LineBasicMaterial({ color: tokens.cyan, transparent: true })
    );
    const pane = new THREE.Mesh(
      new THREE.PlaneGeometry(GATE_WIDTH, GATE_HEIGHT).rotateY(Math.PI / 2),
      new THREE.MeshBasicMaterial({
        color: tokens.cyan,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    pane.position.y = GATE_HEIGHT / 2;
    pane.renderOrder = 1;
    const name_ = label(name);
    name_.position.set(0, GATE_HEIGHT + 10, half - 20);
    group.add(pane, frame, name_);
    object.add(group);
    return {
      set(x) {
        const on = gateFade(x);
        group.visible = on > 0.001;
        group.position.x = x;
        frame.material.opacity = on;
        pane.material.opacity = 0.1 * on;
        name_.material.opacity = on;
      },
    };
  }
  const stepGate = makeGate("STEP");
  const dxfGate = makeGate("DXF");

  // ---- Conveyor rails ---------------------------------------------------
  // Two rails with ticks that pass under the chassis at the speed of the
  // gates. They fade out with distance, like the floor they sit on.
  const railAlpha = (x, z) =>
    Math.max(0, 1 - Math.pow((Math.hypot(x, z) * SCALE) / 86, 2));
  const railColour = new THREE.Color(0xcbd5e1);
  const railPieces = 20;
  const tickCount = Math.ceil((RAIL_REACH * 2) / TICK_PITCH);
  const railVertices = (railPieces + tickCount) * 2 * 2;
  const railPositions = new Float32Array(railVertices * 3);
  const railColours = new Float32Array(railVertices * 4);
  const railGeometry = new THREE.BufferGeometry();
  railGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(railPositions, 3)
  );
  railGeometry.setAttribute("color", new THREE.BufferAttribute(railColours, 4));
  const rails = new THREE.LineSegments(
    railGeometry,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
    })
  );
  rails.position.y = -0.3;
  object.add(rails);

  function setRails(travel) {
    let v = 0;
    const put = (x, z) => {
      railPositions.set([x, 0, z], v * 3);
      railColours.set(
        [railColour.r, railColour.g, railColour.b, railAlpha(x, z)],
        v * 4
      );
      v++;
    };
    [-1, 1].forEach((side) => {
      const z = side * RAIL_Z;
      for (let i = 0; i < railPieces; i++) {
        const piece = (RAIL_REACH * 2) / railPieces;
        put(-RAIL_REACH + i * piece, z);
        put(-RAIL_REACH + (i + 1) * piece, z);
      }
      for (let i = 0; i < tickCount; i++) {
        const span = tickCount * TICK_PITCH;
        const x =
          ((((i * TICK_PITCH - travel) % span) + span) % span) - span / 2;
        put(x, z);
        put(x, z - side * TICK_LENGTH);
      }
    });
    railGeometry.attributes.position.needsUpdate = true;
    railGeometry.attributes.color.needsUpdate = true;
  }

  // ---- Labels and callout -----------------------------------------------
  const extension = label("");
  extension.position.set(0, HEIGHT + 30, 0);
  object.add(extension);

  // Callout on the back flange: leader from the face up and out to the
  // label, clear of the chassis.
  const calloutFrom = new THREE.Vector3(22, HEIGHT * 0.6, -DEPTH / 2);
  const calloutTo = new THREE.Vector3(HALF + 22, HEIGHT + 34, -DEPTH / 2);
  const leader = stroke(tokens.cyan, 1.5);
  leader.renderOrder = 3;
  const calloutLabel = label("");
  calloutLabel.center.set(0.12, 0.5);
  calloutLabel.position.copy(calloutTo);
  object.add(leader, calloutLabel);

  // ---- Conversion note --------------------------------------------------
  const noteRows = [
    ["Missing face", "Patched"],
    ["Units", "Millimetres"],
  ];

  const noteTexture = (ticked) =>
    cached(`note-${ticked}`, 480, 512, (ctx) => {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(0, 0, 480, 512, 16);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.font = `600 22px ${fontFamily}`;
      ctx.fillText("CONVERSION NOTE", 40, 66);
      const rule = (y) => {
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(40, y);
        ctx.lineTo(440, y);
        ctx.stroke();
      };
      noteRows.forEach(([name, value], i) => {
        const y = 100 + i * 136;
        rule(y);
        if (i >= ticked) return;
        ctx.fillStyle = "#475569";
        ctx.font = `400 24px ${fontFamily}`;
        ctx.fillText(name, 40, y + 48);
        ctx.fillStyle = "#0f172a";
        ctx.font = `600 34px ${fontFamily}`;
        ctx.fillText(value, 40, y + 96);
        ctx.fillStyle = "#0e7490";
        ctx.beginPath();
        ctx.arc(414, y + 70, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#f8fafc";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        ctx.moveTo(404, y + 71);
        ctx.lineTo(411, y + 78);
        ctx.lineTo(424, y + 62);
        ctx.stroke();
      });
      rule(372);
      ctx.fillStyle = "#334155";
      ctx.font = `400 24px ${fontFamily}`;
      ctx.fillText("Opened and checked before", 40, 424);
      ctx.fillText("delivery", 40, 458);
    });

  const note = new THREE.Sprite(
    new THREE.SpriteMaterial({ transparent: true, depthTest: false })
  );
  note.scale.set(70.3 * UI, 75 * UI, 1);
  note.renderOrder = 4;
  object.add(note);

    // ---- State ------------------------------------------------------------
  const target = new THREE.Vector3(0, 10, 0);
  let time = 0;
  let showcaseOn = false;
  let noteIn = 0;

  // Hold the note in the camera's plane, at the right of the view, so it
  // sits beside the chassis in the story view and in the showcase alike.
  function placeNote() {
    const azimuth = showcaseOn ? 0 : AZIMUTH;
    const elevation = showcaseOn ? SHOWCASE_ELEVATION : ELEVATION;
    const right = new THREE.Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
    const back = new THREE.Vector3(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation)
    );
    const up = new THREE.Vector3().crossVectors(back, right);
    note.position
      .copy(target)
      .addScaledVector(right, lerp(70, 64, noteIn))
      // Story: top right, above the flat pattern. Showcase: raised, beside
      // the turning chassis.
      .addScaledVector(up, showcaseOn ? 20 : 42)
      .divideScalar(SCALE);
  }

  function apply() {
    const p = showcaseOn ? SHOWCASE : paramsAt(time);

    edgeMaterial.opacity = p.edges;
    setChassis(p);
    mainSolid.fade(p.edges);
    backSolid.fade(p.edges);
    setOutline(p.outlineFrom);

    setMissing(p.missingFrom);
    missingDashed.material.opacity = p.missing;
    missingSolid.material.opacity = p.missing;
    missingDashed.visible = p.missing > 0.001 && !p.patched;
    missingSolid.visible = p.missing > 0.001 && p.patched;

    setTrace(p.trace);
    trace.visible = p.trace > 0.001;
    laser.material.opacity = p.laser;
    laser.visible = p.laser > 0.001;

    stepGate.set(p.stepGate);
    dxfGate.set(p.dxfGate);

    setRails(p.travel);
    rails.material.opacity = p.rails;
    rails.visible = p.rails > 0.001;

    setMap(extension.material, labelTexture(p.extension));
    extension.material.opacity = p.extensionOn;
    extension.visible = p.extensionOn > 0.001;

    setPath(leader, [
      calloutFrom,
      calloutFrom.clone().lerp(calloutTo, Math.min(1, p.callout * 1.5)),
    ]);
    leader.material.opacity = p.callout;
    leader.visible = p.callout > 0.001;
    setMap(calloutLabel.material, labelTexture(p.calloutText));
    calloutLabel.material.opacity = ramp(p.callout, 0.6, 1);
    calloutLabel.visible = calloutLabel.material.opacity > 0.001;

    noteIn = p.note;
    setMap(note.material, noteTexture(p.ticked));
    note.material.opacity = p.note;
    note.visible = p.note > 0.001;
    placeNote();
  }

  function update(t) {
    time = t;
    apply();
  }

  // Showcase view, independent of scene time: the story ends on the flat
  // pattern, so the showcase swaps in the finished folded chassis and its
  // ticked note, with no gates, rails or labels. `spin` turns the chassis
  // about its centre (radians).
  function view({ spin, showcase }) {
    const on = showcase > 0.5;
    if (on !== showcaseOn) {
      showcaseOn = on;
      apply();
    }
    // Showcase: the chassis sits left of centre, clear of the conversion note.
    body.position.x = on ? -SHOWCASE_SHIFT : 0;
    body.rotation.y = on ? spin : 0;
  }

  return {
    object,
    update,
    view,
    camera: {
      target,
      distance: 290,
      elevation: ELEVATION,
      swing: 0,
      period: 15,
      // Story: a fixed view from the front right. The chassis holds the
      // centre while the gates and rail ticks pass. No pendulum.
      at: () => ({ azimuth: AZIMUTH }),
      // Showcase: a higher, isometric-style view; one full turn in 24 s.
      showcaseElevation: SHOWCASE_ELEVATION,
      showcaseDistance: 300,
      spinPeriod: 24,
      // The landing still (cad-file-conversion-chassis-01) is posed at this angle, so
      // the still hands over to the canvas without a jump.
      showcaseSpin: 0.7,
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
      mainSolid.dispose();
      backSolid.dispose();
    },
  };
}
