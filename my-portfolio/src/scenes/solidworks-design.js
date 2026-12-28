// SolidWorks design scroll scene: a dumbbell built feature by feature, then
// one driving value, its mass, rebuilds it into a family of three. Every
// value is a function of t, so the scene can be scrubbed in either direction.
//
// The part is a generic hex dumbbell (src/scenes/parts/dumbbell.js). The
// driving value is the mass in kg: the bar is fixed, and the heads' across-
// flats size and length follow from the mass left for them (the maths is at
// the top of dumbbell.js). So stepping 10 -> 15 -> 20 kg grows the heads.
//
// Timeline (seconds; panes in src/app/services/solidworks-design/sceneConfig.js):
//   0.0  top-down on the sketch plane; the half profile draws (Sketch1), the
//        driving value "10 kg" arrives
//   3.0  view tilts to three-quarter; Revolve1 sweeps the profile round the
//        axis; Cut-Extrude1 cuts the hex flats and the part settles onto one;
//        Chamfer1 bevels the head ends; Knurl1 wraps the handle
//   6.8  a copy slides back and the mass counts 10 -> 15; again 15 -> 20
//  10.6  the three take their metal finish, front to back
//
// Finish (DESIGN_SYSTEM.md §0): raw cast iron while being modelled, then
// heads mid-grey steel, collars bright, handle dark steel, all shaded
// with edges.

import {
  DUMBBELL,
  headFor,
  handleGeometry,
  collarGeometry,
  headGeometry,
  knurlGeometry,
  profilePoints,
} from "./parts/dumbbell";
import { METAL, metal, finishAt, edgeInk, edgeGeometry } from "./finish";

const MASSES = [10, 15, 20];
const PITCH = 180; // row spacing, front to back, mm
const SINK = 0.6; // a copy sits this far down while it slides out of its parent
const FIRST = headFor(MASSES[0]);
const SKETCH_Y = FIRST.corner; // axis height while the heads are still round

// World units per millimetre.
const SCALE = 0.3;
const RAD = Math.PI / 180;
export const END = 12.5;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;

// Feature list: name and the time it ticks on.
const FEATURES = [
  ["Sketch1", 0.5],
  ["Revolve1", 3.6],
  ["Cut-Extrude1", 4.9],
  ["Chamfer1", 5.6],
  ["Knurl1", 6.1],
];

export function paramsAt(t) {
  const second = easeInOut(ramp(t, 7.5, 8.5));
  const third = easeInOut(ramp(t, 9.0, 10.0));
  return {
    profile: easeInOut(ramp(t, 0.5, 1.6)),
    tag: easeOut(ramp(t, 1.7, 2.2)),
    tilt: easeInOut(ramp(t, 3.0, 4.0)),
    sweep: easeInOut(ramp(t, 3.4, 4.3)),
    cutSketch: ramp(t, 4.5, 4.8) * (1 - ramp(t, 5.1, 5.4)),
    cut: easeInOut(ramp(t, 4.8, 5.4)),
    chamfer: easeInOut(ramp(t, 5.6, 6.0)) * DUMBBELL.chamfer,
    knurl: ramp(t, 6.1, 6.5),
    list: 1 - ramp(t, 6.8, 7.2),
    family: easeInOut(ramp(t, 6.8, 7.6)),
    bells: [
      { on: 1, z: PITCH, mass: 10, sink: 0 },
      {
        on: ramp(t, 6.8, 6.95),
        z: lerp(PITCH, 0, easeInOut(ramp(t, 6.8, 7.5))),
        mass: lerp(10, 15, second),
        sink: SINK * (1 - ramp(t, 7.3, 7.5)),
      },
      {
        on: ramp(t, 8.5, 8.65),
        z: lerp(0, -PITCH, easeInOut(ramp(t, 8.5, 9.0))),
        mass: lerp(15, 20, third),
        sink: SINK * (1 - ramp(t, 8.85, 9.0)),
      },
    ],
    finish: [0, 1, 2].map((i) => easeInOut(ramp(t, 10.6 + i * 0.25, 11.2 + i * 0.25))),
  };
}

// Camera for the story, in world units. Starts top-down on the sketch plane,
// tilts to three-quarter, then widens to take in the family.
function storyCamera(THREE, t) {
  const p = paramsAt(t);
  const first = new THREE.Vector3(0, SKETCH_Y * SCALE, (PITCH - 8) * SCALE);
  const family = new THREE.Vector3(0, 12, 4);
  return {
    elevation: lerp(80, 27, p.tilt) * RAD,
    azimuth: lerp(0, 35, p.tilt) * RAD,
    target: first.lerp(family, p.family),
    distance: lerp(215, 330, p.family),
    // Top-down, the floor would fill the canvas; the sketch plane is the
    // surface there. The floor arrives as the view tilts.
    floor: p.tilt,
  };
}

export function create({ THREE, tokens, fontFamily }) {
  // object: everything. body: the dumbbells and their values, which turn
  // together in the showcase. The feature list stays on object.
  const object = new THREE.Group();
  object.scale.setScalar(SCALE);
  const body = new THREE.Group();
  object.add(body);
  const textures = new Map();
  const disposables = [];

  // Construction lines faded as a set in the showcase.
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

  const cyanLine = () =>
    new THREE.LineBasicMaterial({ color: tokens.cyan, transparent: true, depthTest: false });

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

  const listTexture = (text) =>
    cached(`list-${text}`, 360, 96, (ctx) => {
      ctx.font = `400 40px ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = tokens.ink;
      ctx.fillText(text, 8, 50);
    });

  // Driving value on a navy plate, so it reads over the part and the floor.
  const valueTexture = (text) =>
    cached(`value-${text}`, 256, 96, (ctx) => {
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.beginPath();
      ctx.roundRect(4, 8, 248, 80, 14);
      ctx.fill();
      ctx.strokeStyle = "rgba(34, 211, 238, 0.7)";
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.font = `400 40px ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.textAlign = "center";
      ctx.fillStyle = tokens.ink;
      ctx.fillText(text, 128, 50);
    });

  // ---- Shared geometry ----------------------------------------------------
  const knurl = knurlGeometry(THREE);
  disposables.push(knurl);

  // ---- One dumbbell -------------------------------------------------------
  // A copy starts inside the dumbbell it is copied from, so for a moment their
  // faces coincide; each later copy is offset further in depth and sinks a
  // fraction while it slides out, so the earlier one always wins.
  function makeBell(_, index) {
    const group = new THREE.Group();
    const offset = { polygonOffsetFactor: 1 + index * 2, polygonOffsetUnits: 1 + index * 2 };
    const skins = {
      head: metal(THREE, METAL.iron, { transparent: true, ...offset }),
      collar: metal(THREE, METAL.iron, { transparent: true, ...offset }),
      handle: metal(THREE, METAL.iron, { transparent: true, ...offset }),
    };
    const grades = { head: METAL.steel, collar: METAL.bright, handle: METAL.dark };
    const ink = edgeInk(THREE, { transparent: true });
    const knurlInk = edgeInk(THREE, { transparent: true });

    // Each part: right-hand mesh and, for collar and head, a left-hand one
    // turned 180° about the vertical (the section is symmetric).
    const part = (name, mirrored) => {
      const meshes = [new THREE.Mesh(new THREE.BufferGeometry(), skins[name])];
      if (mirrored) {
        const left = new THREE.Mesh(meshes[0].geometry, skins[name]);
        left.rotation.y = Math.PI;
        meshes.push(left);
      }
      meshes.forEach((mesh) => {
        const lines = new THREE.LineSegments(new THREE.BufferGeometry(), ink);
        mesh.add(lines);
        group.add(mesh);
      });
      let built = "";
      return {
        meshes,
        build(key, make) {
          if (key === built) return;
          built = key;
          const geometry = make();
          const edges = edgeGeometry(THREE, geometry);
          meshes[0].geometry.dispose();
          meshes[0].children[0].geometry.dispose();
          meshes.forEach((mesh) => {
            mesh.geometry = geometry;
            mesh.children[0].geometry = edges;
          });
        },
        dispose() {
          meshes[0].geometry.dispose();
          meshes[0].children[0].geometry.dispose();
        },
      };
    };
    const handle = part("handle", false);
    const collar = part("collar", true);
    const head = part("head", true);
    const knurled = new THREE.LineSegments(knurl, knurlInk);
    group.add(knurled);

    const value = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthTest: false })
    );
    value.scale.set(80, 30, 1);
    value.renderOrder = 2;
    body.add(group, value);

    return {
      group,
      value,
      set({ mass, sweep, cut, chamfer, knurl: knurlOn, alpha, finish, z, sink, tag }) {
        const sweepKey = sweep.toFixed(3);
        handle.build(sweepKey, () => handleGeometry(THREE, sweep));
        collar.build(sweepKey, () => collarGeometry(THREE, sweep));
        const key = [mass.toFixed(2), sweepKey, cut.toFixed(3), chamfer.toFixed(2)].join();
        head.build(key, () => headGeometry(THREE, mass, { sweep, cut, chamfer }));

        const size = headFor(mass);
        // Round heads stand on their corners' circle; the cut drops the part
        // onto a flat.
        const axis = lerp(size.corner, size.F / 2, cut);
        group.position.set(0, axis - sink, z);

        const solid = alpha * (sweep > 0 ? 1 : 0);
        group.visible = solid > 0.001;
        Object.entries(skins).forEach(([name, skin]) => {
          finishAt(skin, grades[name], finish);
          skin.opacity = solid;
          skin.depthWrite = solid > 0.99;
        });
        ink.opacity = solid;
        knurlInk.opacity = solid * knurlOn * 0.55;
        knurled.visible = knurlInk.opacity > 0.001;

        setMap(value.material, valueTexture(`${Math.round(mass)} kg`));
        value.position.set(0, 0.3, z + size.F / 2 + 14);
        value.material.opacity = alpha * tag;
        value.visible = value.material.opacity > 0.001;
      },
      dispose() {
        [handle, collar, head].forEach((p) => p.dispose());
        [...Object.values(skins), ink, knurlInk].forEach((m) => m.dispose());
      },
    };
  }

  const bells = MASSES.map(makeBell);

  // ---- Sketch -------------------------------------------------------------
  // Horizontal sketch plane through the axis; the half profile lies on the
  // -z side (towards the top of the top-down view).
  const sketch = new THREE.Group();
  sketch.position.set(0, SKETCH_Y, PITCH);
  body.add(sketch);
  const planeW = 2 * FIRST.end + 50;
  const plane = new THREE.Mesh(
    new THREE.PlaneGeometry(planeW, FIRST.corner + 70).rotateX(-Math.PI / 2),
    new THREE.MeshBasicMaterial({
      color: 0x64748b,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  plane.position.z = -FIRST.corner / 2;
  const planeEdge = new THREE.LineSegments(
    new THREE.EdgesGeometry(plane.geometry),
    cyanLine()
  );
  planeEdge.position.copy(plane.position);
  sketch.add(plane, planeEdge);
  disposables.push(plane.geometry, planeEdge.geometry);

  // Centreline (construction), then the profile drawn along its length.
  const centreline = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-FIRST.end - 18, 0.3, 0),
      new THREE.Vector3(FIRST.end + 18, 0.3, 0),
    ]),
    cyanLine()
  );
  const profile = new THREE.Line(new THREE.BufferGeometry(), cyanLine());
  sketch.add(centreline, profile);
  disposables.push(centreline.geometry, profile.geometry);
  const outline = profilePoints(MASSES[0]).map(([x, r]) => new THREE.Vector3(x, 0.3, -r));
  const lengths = [0];
  for (let i = 1; i < outline.length; i++) {
    lengths.push(lengths[i - 1] + outline[i].distanceTo(outline[i - 1]));
  }
  function setProfile(fraction) {
    const reach = lengths[lengths.length - 1] * fraction;
    const points = [outline[0]];
    for (let i = 1; i < outline.length; i++) {
      if (lengths[i] <= reach) {
        points.push(outline[i]);
        continue;
      }
      const k = (reach - lengths[i - 1]) / (lengths[i] - lengths[i - 1]);
      points.push(outline[i - 1].clone().lerp(outline[i], k));
      break;
    }
    profile.geometry.dispose();
    profile.geometry = new THREE.BufferGeometry().setFromPoints(points);
  }

  // Cut-Extrude1's sketch: a hexagon on the right head's end face.
  const hexagon = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 6 }, (_, k) => {
        const a = Math.PI / 3 + (k * Math.PI) / 3;
        const r = FIRST.corner;
        return new THREE.Vector3(FIRST.end + 0.6, r * Math.sin(a), r * Math.cos(a));
      })
    ),
    cyanLine()
  );
  bells[0].group.add(hexagon);
  disposables.push(hexagon.geometry);

  const sketchFade = annotate(sketch, [
    plane.material,
    planeEdge.material,
    centreline.material,
    profile.material,
  ]);
  const hexFade = annotate(hexagon, [hexagon.material]);

  // ---- Feature list -------------------------------------------------------
  // Held in the camera's plane, top right of the view, so it stays put while
  // the view tilts.
  const list = FEATURES.map(([name]) => {
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: listTexture(name), transparent: true, depthTest: false })
    );
    sprite.center.set(0, 0.5);
    sprite.scale.set(66 * (0.7 / SCALE), 17.6 * (0.7 / SCALE), 1);
    sprite.renderOrder = 2;
    object.add(sprite);
    return sprite;
  });

  function placeList(camera) {
    const { target, distance, elevation, azimuth } = camera;
    const right = new THREE.Vector3(Math.cos(azimuth), 0, -Math.sin(azimuth));
    const back = new THREE.Vector3(
      Math.sin(azimuth) * Math.cos(elevation),
      Math.sin(elevation),
      Math.cos(azimuth) * Math.cos(elevation)
    );
    const up = new THREE.Vector3().crossVectors(back, right);
    list.forEach((sprite, i) => {
      sprite.position
        .copy(target)
        .addScaledVector(right, distance * 0.14)
        .addScaledVector(up, distance * (0.21 - i * 0.04))
        .divideScalar(SCALE);
    });
  }

  // ---- Update -------------------------------------------------------------
  function update(t) {
    const p = paramsAt(t);

    bells.forEach((bell, i) => {
      const state = p.bells[i];
      bell.set({
        mass: state.mass,
        sweep: i === 0 ? p.sweep : 1,
        cut: i === 0 ? p.cut : 1,
        chamfer: i === 0 ? p.chamfer : DUMBBELL.chamfer,
        knurl: i === 0 ? p.knurl : 1,
        alpha: state.on,
        finish: p.finish[i],
        z: state.z,
        sink: state.sink,
        tag: i === 0 ? p.tag : 1,
      });
    });

    // Sketch: plane and centreline from the start, gone as the solid forms.
    const sketchOn = 1 - ramp(t, 3.6, 4.2);
    sketchFade.base = sketchOn;
    setProfile(p.profile);
    profile.visible = p.profile > 0;
    hexFade.base = p.cutSketch;

    placeList(storyCamera(THREE, t));
    list.forEach((sprite, i) => {
      sprite.userData.base = ramp(t, FEATURES[i][1], FEATURES[i][1] + 0.3) * p.list;
    });

    applyView();
  }

  // Showcase view, independent of scene time: `spin` turns the family about
  // its centre (radians); `showcase` (0 to 1) fades the construction lines and
  // the feature list so the turning parts read cleanly. The kg values stay.
  function applyView() {
    list.forEach((sprite) => {
      sprite.material.opacity = (sprite.userData.base ?? 0) * annotationFade;
      sprite.visible = sprite.material.opacity > 0.001;
    });
    applyFade();
    // The plane is a faint wash, not a line: a fraction of the fade.
    plane.material.opacity *= 0.16;
  }

  function view({ spin, showcase }) {
    // Only the showcase turns the family; the story stays square to its own
    // camera (the stage keeps passing the last spin while the story plays).
    body.rotation.y = showcase > 0.5 ? spin : 0;
    annotationFade = 1 - showcase;
    applyView();
  }

  return {
    object,
    update,
    view,
    end: END,
    camera: {
      target: new THREE.Vector3(-14, 12, -8),
      distance: 300,
      elevation: 27 * RAD,
      swing: 0,
      period: 15,
      // Story: top-down on the sketch, tilting to three-quarter. No pendulum.
      at: (t) => storyCamera(THREE, t),
      // Showcase: a higher, isometric-style view; one full turn in 24 s.
      showcaseElevation: 30 * RAD,
      showcaseDistance: 370,
      spinPeriod: 24,
      // The landing still (solidworks-design-steel-01) is posed at this angle; the
      // turn starts here so the still hands over to the canvas without a jump.
      showcaseSpin: 0.6,
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
      bells.forEach((bell) => bell.dispose());
      disposables.forEach((geometry) => geometry.dispose());
    },
  };
}
