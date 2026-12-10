// Contact page scene: "your brief arrives". The three things the page asks
// for land on the blueprint floor on the left: a pencil sketch on paper, the
// physical sample (raw cast iron, framed by viewfinder marks: "photos of a
// sample") and an existing model (a cyan STEP wireframe). They slide to the
// centre and become one part, brushed silver and shaded with edges, and a
// card on the right lists what the client gets back. The part is the slotted
// bracket from ./parts/bracket, as on the SolidWorks design page and the
// homepage plate.
//
// Played once on load by ContactScene, then held at END. A pure function of
// time; the timing is src/lib/contactBrief.mjs:
//
//   0.2-1.4   inputs arrive, labels follow
//   2.0-3.0   inputs slide to the centre; the sketch outline lifts off
//   2.6-3.4   centre wireframe draws in
//   3.4-4.2   shaded faces fade in
//   4.2-4.8   card slides in
//   4.8-6.0   four rows tick
//   6.4       END
//
// Replaces the 2026 glass CONTACT lettering, which was the one scene with
// cyan as a material rather than as construction geometry.

import { BRACKET, cutPaths, outlineShape } from "./parts/bracket";
import { METAL, EDGE_INK, EDGE_ANGLE, metal, edgeInk, edgeGeometry } from "./finish";
import { stroke, setSegments } from "./lines";
import { END, briefAt } from "@/lib/contactBrief.mjs";

const RAD = Math.PI / 180;
const WIDTH = 90; // bracket W, mm
const SCALE = 0.78; // world units per mm for the finished part
const INPUT_SCALE = 0.5; // the inputs are drawn smaller than the result
const DROP = 6; // world units an input falls as it arrives
const CARD_SLIDE = 16;
const PAPER_W = 60;
const SKETCH_PX = 4.6; // sketch texture px per mm
const SKETCH_MM = (PAPER_W / 640) * SKETCH_PX; // world units per mm on the paper

// Where things sit (world units). The frame is 21:9: inputs left, part
// centre, card right.
const HOME = {
  sketch: { x: -122, z: -76 },
  sample: { x: -112, z: -18 },
  step: { x: -58, z: -74 },
};
const PART_X = -44;
const CARD = { x: 60, y: 4, z: 18, w: 98 };

const ROWS = [
  ["SLDPRT / SLDASM", "NATIVE MODEL"],
  ["DFM review", "WRITTEN REPORT"],
  ["STEP / DXF", "EXPORTS"],
  ["PDF drawings", "DIMENSIONED"],
];

// Seeded wobble, so the sketch is the same on every load (the still frames
// must match the canvas).
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  };
}

export function create({ THREE, tokens, fontFamily }) {
  const object = new THREE.Group();
  const textures = new Map();
  const geometries = [];
  const keep = (geometry) => {
    geometries.push(geometry);
    return geometry;
  };
  const { depth: DEPTH, thickness: THICK, fillet: FILLET } = BRACKET;
  const half = DEPTH / 2;

  // ---- Bracket geometry, centred on the origin, lying flat ---------------
  const shape = outlineShape(THREE, WIDTH, FILLET);
  shape.holes = cutPaths(THREE, WIDTH);
  const centred = (geometry) =>
    geometry.rotateX(-Math.PI / 2).translate(-WIDTH / 2, 0, 0);
  const partGeometry = keep(
    centred(
      new THREE.ExtrudeGeometry(shape, {
        depth: THICK,
        bevelEnabled: false,
        curveSegments: 14,
      }),
    ),
  );
  // The sample: the same part with softened, worn edges.
  const sampleGeometry = keep(
    centred(
      new THREE.ExtrudeGeometry(shape, {
        depth: THICK - 1.2,
        bevelEnabled: true,
        bevelThickness: 0.6,
        bevelSize: 0.6,
        bevelSegments: 2,
        curveSegments: 14,
      }),
    ).translate(0, 0.6, 0),
  );

  // Wireframe segments (every edge, holes and slot walls included), sorted
  // left to right so the centre wireframe draws in as a sweep.
  const wirePairs = (() => {
    const edges = new THREE.EdgesGeometry(partGeometry, EDGE_ANGLE);
    const p = edges.attributes.position.array;
    const pairs = [];
    for (let i = 0; i < p.length; i += 6) {
      pairs.push([
        new THREE.Vector3(p[i], p[i + 1], p[i + 2]),
        new THREE.Vector3(p[i + 3], p[i + 4], p[i + 5]),
      ]);
    }
    edges.dispose();
    pairs.sort((a, b) => Math.min(a[0].x, a[1].x) - Math.min(b[0].x, b[1].x));
    return pairs;
  })();
  const flat = (pairs) => pairs.flatMap(([a, b]) => [a, b]);

  // ---- Textures ------------------------------------------------------------
  const canvasTexture = (key, width, height, paint) => {
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    paint(c.getContext("2d"));
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    textures.set(key, texture);
    return texture;
  };

  // Hand-drawn top view of the bracket on a sheet of paper, with two rough
  // dimensions. Strokes wobble and overshoot a little.
  const sketchTexture = canvasTexture("sketch", 640, 480, (ctx) => {
    const rand = seeded(7);
    ctx.fillStyle = "#e2e8f0";
    ctx.fillRect(0, 0, 640, 480);
    ctx.strokeStyle = "#1e293b";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const k = SKETCH_PX;
    const ox = 320 - (WIDTH * k) / 2;
    const oy = 230;
    const toPx = (x, y) => [ox + x * k, oy - y * k];
    const wobbly = (points, passes = 2) => {
      for (let pass = 0; pass < passes; pass += 1) {
        ctx.lineWidth = pass === 0 ? 5 : 2.4;
        ctx.beginPath();
        points.forEach(([x, y], i) => {
          const [px, py] = toPx(x, y);
          const jx = px + rand() * 3;
          const jy = py + rand() * 3;
          if (i === 0) ctx.moveTo(jx, jy);
          else ctx.lineTo(jx, jy);
        });
        ctx.stroke();
      }
    };
    wobbly(shape.getPoints(10).map((v) => [v.x, v.y]).concat([[shape.getPoints(10)[0].x, shape.getPoints(10)[0].y]]));
    cutPaths(THREE, WIDTH).forEach((path) => {
      const pts = path.getPoints(12).map((v) => [v.x, v.y]);
      wobbly(pts.concat([pts[0]]), 1);
    });
    // Dimensions: overall width under the part, depth on the right.
    const dimY = -half - 9;
    wobbly([[0, dimY], [WIDTH, dimY]], 1);
    wobbly([[0, -half - 4], [0, dimY - 3]], 1);
    wobbly([[WIDTH, -half - 4], [WIDTH, dimY - 3]], 1);
    const dimX = WIDTH + 9;
    wobbly([[dimX, -half], [dimX, half]], 1);
    ctx.fillStyle = "#1e293b";
    ctx.font = `italic 400 44px ${fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    const [tx, ty] = toPx(WIDTH / 2, dimY);
    ctx.fillText("90", tx, ty + 8);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    const [sx, sy] = toPx(dimX, 0);
    ctx.fillText("40", sx + 10, sy);
    // A pencil note in the corner.
    ctx.font = `italic 400 34px ${fontFamily}`;
    ctx.fillText("8 thk, 2 holes + slot", 40, 52);
  });

  // Floor label: uppercase, ink, on a navy plate so it reads over the grid.
  const labelTexture = (text) =>
    canvasTexture(`label-${text}`, 320, 88, (ctx) => {
      ctx.font = `600 40px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = tokens.ink;
      ctx.fillText(text, 160, 46);
    });

  // Viewfinder corners: the sample is being photographed.
  const finderTexture = canvasTexture("finder", 512, 320, (ctx) => {
    ctx.strokeStyle = tokens.muted;
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    const m = 8;
    const l = 56;
    const corner = (x, y, dx, dy) => {
      ctx.beginPath();
      ctx.moveTo(x, y + dy * l);
      ctx.lineTo(x, y);
      ctx.lineTo(x + dx * l, y);
      ctx.stroke();
    };
    corner(m, m, 1, 1);
    corner(512 - m, m, -1, 1);
    corner(m, 320 - m, 1, -1);
    corner(512 - m, 320 - m, -1, -1);
  });

  // The card, in the style of the DFM and liaison report cards.
  // Landscape, rows in two columns: the 21:9 frame is too short for a tall
  // card at a readable size. Sub-lines are set large on purpose: they must
  // come out at 12 CSS px or more at a 1024 px viewport.
  const CW = 880;
  const CH = 480;
  const cardTexture = (ticks) =>
    canvasTexture(`card-${ticks}`, CW, CH, (ctx) => {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(0, 0, CW, CH, 20);
      ctx.fill();
      const pad = 36;
      ctx.textBaseline = "alphabetic";
      ctx.fillStyle = "#475569";
      ctx.font = `600 32px ${fontFamily}`;
      ctx.fillText("YOUR BRIEF", pad, 66);
      ctx.fillStyle = "#0f172a";
      ctx.font = `300 48px ${fontFamily}`;
      ctx.fillText("What you get back", pad, 126);
      const gap = 24;
      const colW = (CW - pad * 2 - gap) / 2;
      ROWS.forEach(([main, sub], i) => {
        const x0 = pad + (i % 2) * (colW + gap);
        const top = 158 + Math.floor(i / 2) * 150;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x0, top);
        ctx.lineTo(x0 + colW, top);
        ctx.stroke();
        // Tick box on the left, text after it.
        const by = top + 26;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(x0, by, 32, 32, 7);
        ctx.stroke();
        if (i < ticks) {
          ctx.strokeStyle = "#0e7490";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(x0 + 7, by + 17);
          ctx.lineTo(x0 + 13, by + 24);
          ctx.lineTo(x0 + 26, by + 8);
          ctx.stroke();
        }
        const tx = x0 + 46;
        const fit = (font, text, max) => {
          ctx.font = font;
          return ctx.measureText(text).width <= max;
        };
        ctx.fillStyle = "#0f172a";
        // The longest name steps down a size rather than running over.
        const mainFont = fit(`400 40px ${fontFamily}`, main, colW - 46)
          ? `400 40px ${fontFamily}`
          : `400 34px ${fontFamily}`;
        ctx.font = mainFont;
        ctx.fillText(main, tx, top + 56);
        ctx.fillStyle = "#475569";
        ctx.font = `600 34px ${fontFamily}`;
        ctx.fillText(sub, tx, top + 104);
      });
    });

  const sprite = (parent, width, height, center = [0.5, 0.5]) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthTest: false }),
    );
    s.scale.set(width, height, 1);
    s.center.set(...center);
    s.renderOrder = 3;
    parent.add(s);
    return s;
  };

  // ---- Inputs --------------------------------------------------------------
  // 1. Sketch: a sheet of paper lying flat, turned a little.
  const sketch = new THREE.Group();
  const paper = new THREE.Mesh(
    keep(new THREE.PlaneGeometry(PAPER_W, PAPER_W * 0.75).rotateX(-Math.PI / 2)),
    new THREE.MeshBasicMaterial({
      map: sketchTexture,
      transparent: true,
      side: THREE.DoubleSide,
    }),
  );
  paper.position.y = 0.4;
  sketch.add(paper);
  sketch.rotation.y = 8 * RAD;
  object.add(sketch);

  // 2. Sample: raw cast iron, worn edges, in viewfinder marks.
  const sample = new THREE.Group();
  const sampleSkin = metal(THREE, METAL.iron, {
    roughness: 0.75,
    metalness: 0.1,
    emissiveIntensity: 0.04,
    transparent: true,
  });
  const sampleMesh = new THREE.Mesh(sampleGeometry, sampleSkin);
  const sampleEdges = new THREE.LineSegments(
    keep(edgeGeometry(THREE, sampleGeometry)),
    edgeInk(THREE, { transparent: true }),
  );
  sampleMesh.add(sampleEdges);
  sampleMesh.scale.setScalar(INPUT_SCALE);
  sampleMesh.rotation.y = -14 * RAD;
  sample.add(sampleMesh);
  const finder = sprite(sample, 56, 35);
  finder.material.map = finderTexture;
  finder.position.y = 6;
  object.add(sample);

  // 3. STEP file: the same part as a cyan wireframe, floating a little.
  const step = new THREE.Group();
  const stepWire = stroke(tokens.cyan, 1.6);
  setSegments(stepWire, flat(wirePairs));
  stepWire.scale.setScalar(INPUT_SCALE);
  stepWire.rotation.y = 10 * RAD;
  stepWire.position.y = 9;
  step.add(stepWire);
  object.add(step);

  const inputs = [
    { group: sketch, home: HOME.sketch, fade: [paper.material], text: "SKETCH" },
    {
      group: sample,
      home: HOME.sample,
      fade: [sampleSkin, sampleEdges.material, finder.material],
      text: "SAMPLE",
    },
    { group: step, home: HOME.step, fade: [stepWire.material], text: "STEP FILE" },
  ];
  inputs.forEach((input) => {
    const label = sprite(object, 52, 14.3);
    label.material.map = labelTexture(input.text);
    input.label = label;
  });
  // Label positions, in front of each input on the floor.
  const LABEL_AT = {
    SKETCH: [HOME.sketch.x, 2, HOME.sketch.z - 28],
    SAMPLE: [HOME.sample.x, 2, HOME.sample.z + 30],
    "STEP FILE": [HOME.step.x, 2, HOME.step.z + 24],
  };

  // ---- Outline lift: the sketch's outline rises to the centre -------------
  const outlinePoints = (() => {
    const pts = shape.getPoints(10).map((v) => new THREE.Vector3(v.x - WIDTH / 2, 0, -v.y));
    pts.push(pts[0].clone());
    return pts.slice(1).flatMap((p, i) => [pts[i], p]);
  })();
  const lift = stroke(tokens.cyan, 2);
  setSegments(lift, outlinePoints);
  object.add(lift);

  // ---- The part --------------------------------------------------------------
  const part = new THREE.Group();
  part.scale.setScalar(SCALE);
  part.position.x = PART_X;
  part.rotation.y = -6 * RAD;
  object.add(part);
  const skin = metal(THREE, METAL.silver, { transparent: true });
  const solid = new THREE.Mesh(partGeometry, skin);
  const edges = new THREE.LineSegments(
    keep(edgeGeometry(THREE, partGeometry)),
    edgeInk(THREE, { transparent: true }),
  );
  solid.add(edges);
  part.add(solid);
  const wire = stroke(tokens.cyan, 1.8);
  part.add(wire);
  let wireCount = -1;
  const cyan = new THREE.Color(tokens.cyan);
  const ink = new THREE.Color(EDGE_INK);

  // ---- Card -------------------------------------------------------------------
  const card = sprite(object, CARD.w, CARD.w * (CH / CW), [0.5, 0]);
  let cardTicks = -1;

  // ---- Update -----------------------------------------------------------------
  const sketchFrom = new THREE.Vector3();
  const sketchTo = new THREE.Vector3(PART_X, THICK * SCALE + 0.2, 0);

  const WIDE = {
    target: new THREE.Vector3(-20, 16, -16),
    distance: 262,
    elevation: 27 * RAD,
  };
  const CLOSE = {
    target: new THREE.Vector3(4, 14, 6),
    distance: 222,
    elevation: 24 * RAD,
  };
  const aim = new THREE.Vector3();
  const smoothStep = (x) => x * x * (3 - 2 * x);

  function update(t) {
    const b = briefAt(t);

    inputs.forEach((input, i) => {
      const s = b.inputs[i];
      const { x, z } = input.home;
      input.group.position.set(
        x + (PART_X - x) * s.slide,
        s.drop * DROP,
        z * (1 - s.slide),
      );
      input.group.visible = s.on > 0.001;
      input.fade.forEach((m) => {
        m.opacity = s.on;
      });
      // Shrink a little as it slides in, so it reads as merging.
      input.group.scale.setScalar(1 - 0.25 * s.slide);
      input.label.position.set(...LABEL_AT[input.text]);
      input.label.material.opacity = s.label;
      input.label.visible = s.label > 0.001;
    });
    // Solid iron reads wrong half-transparent over the grid: write depth only
    // when nearly opaque.
    sampleSkin.depthWrite = b.inputs[1].on > 0.95;

    // Outline: from the paper (sketch scale, turned with it) to the part's
    // top face.
    const g = b.inputs[0].slide;
    sketchFrom.set(HOME.sketch.x, 0.8, HOME.sketch.z);
    lift.position.lerpVectors(sketchFrom, sketchTo, g);
    lift.position.y += Math.sin(Math.PI * g) * 14;
    lift.scale.setScalar(SKETCH_MM + (SCALE - SKETCH_MM) * g);
    lift.rotation.y = (8 + (-6 - 8) * g) * RAD;
    lift.material.opacity = b.outlineLift;
    lift.visible = b.outlineLift > 0.001;

    // Centre wireframe: draws in, then hands over to the shaded part.
    const count = Math.round(wirePairs.length * b.wire);
    if (count !== wireCount) {
      wireCount = count;
      setSegments(wire, flat(wirePairs.slice(0, count)));
    }
    wire.material.color.copy(cyan).lerp(ink, b.solid);
    wire.material.opacity = 1 - b.solid;
    wire.visible = count > 0 && b.solid < 0.999;

    skin.opacity = b.solid;
    skin.depthWrite = b.solid > 0.95;
    edges.material.opacity = b.solid;
    solid.visible = b.solid > 0.001;

    // Card.
    if (b.ticks !== cardTicks) {
      cardTicks = b.ticks;
      card.material.map = cardTexture(b.ticks);
      card.material.needsUpdate = true;
    }
    card.position.set(CARD.x + CARD_SLIDE * (1 - b.card), CARD.y, CARD.z);
    card.material.opacity = b.card;
    card.visible = b.card > 0.001;
  }

  update(0);

  return {
    object,
    update,
    end: END,
    // Wide on the inputs at the back, then in on the part and card as the
    // inputs merge, so the held END frame fills the banner.
    camera: {
      target: WIDE.target,
      distance: WIDE.distance,
      elevation: WIDE.elevation,
      swing: 0,
      period: 1,
      at(t) {
        const k = smoothStep(Math.min(Math.max((t - 2.2) / 2.2, 0), 1));
        aim.lerpVectors(WIDE.target, CLOSE.target, k);
        return {
          target: aim,
          distance: WIDE.distance + (CLOSE.distance - WIDE.distance) * k,
          elevation: WIDE.elevation + (CLOSE.elevation - WIDE.elevation) * k,
          azimuth: 0,
        };
      },
    },
    dispose() {
      geometries.forEach((geometry) => geometry.dispose());
      textures.forEach((texture) => texture.dispose());
      [stepWire, lift, wire].forEach((line) => line.geometry.dispose());
    },
  };
}
