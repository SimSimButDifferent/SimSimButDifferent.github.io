// Manufacturing liaison scroll scene. There is no service video for this page;
// the spec is claude/liaison-page-plan.md section 5.1 in the project.
//
// A dotted globe with one cyan arc from the UK to Thailand. A drawing card
// (Rev A) travels out to the factory, a query (Q1) comes back, the drawing is
// revised (cloud, Rev B) and sent again. Then the camera moves in on the
// factory end: a turned sample arrives in raw iron, is checked three times,
// takes its machined finish, and an inspection report arrives. The Vietnam branch lights
// last. Every value is a function of t, so the scene runs backwards too.
//
// Timeline (seconds, beats at 0 / 3.0 / 6.8 / 10.6, end 12.5):
//   0.2  arc draws UK -> Thailand; 1.4 Rev A card travels; 2.8 Thailand lit
//   3.2  Q1 returns to the UK; 4.4 revision cloud, Rev A -> Rev B; 5.6 out
//   6.8  camera drops and moves in a little; 7.4 raw sample; 8.0 / 8.8 / 9.6 checks land
//  10.6  sample finished; 11.0 report arrives; 10.8 Vietnam branch draws
//
// Landing loop (showcase): the globe rocks rather than turns, so the arc never
// goes behind it, and pulses run both ways along the arcs. The inspection
// report is the fixed companion.

import { stroke, setPath } from "./lines";
import { LAND } from "./parts/land";
import { METAL, metal, finishAt, edgeInk, withEdges } from "./finish";

const R = 40; // globe radius
const CENTRE_Y = R + 6;
const ROCK = (20 * Math.PI) / 180;

const clamp01 = (x) => Math.min(1, Math.max(0, x));
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;
// 0 before a, 1 from a to b, 0 after b, with 0.25 s fades.
const window01 = (t, a, b) => ramp(t, a - 0.25, a) * (1 - ramp(t, b, b + 0.25));

const PLACES = {
  uk: { lat: 51.5, lon: -0.1, label: "UK" },
  thailand: { lat: 13.75, lon: 100.5, label: "Thailand" },
  vietnam: { lat: 21.0, lon: 105.8, label: "Vietnam" },
};

const findings = ["Dimensions", "Surface finish", "Material"];

export function create({ THREE, tokens, fontFamily }) {
  const object = new THREE.Group();
  const textures = new Map();
  const toDispose = [];

  // Globe frame: tilts so the arc faces the camera. The globe group inside it
  // turns about its own axis (rocks in the showcase).
  const tilt = new THREE.Group();
  tilt.position.set(0, CENTRE_Y, 0);
  object.add(tilt);
  const globe = new THREE.Group();
  tilt.add(globe);

  const toVec = ({ lat, lon }, radius = R) => {
    const la = (lat * Math.PI) / 180;
    const lo = (lon * Math.PI) / 180;
    return new THREE.Vector3(
      radius * Math.cos(la) * Math.sin(lo),
      radius * Math.sin(la),
      radius * Math.cos(la) * Math.cos(lo),
    );
  };

  // Face the middle of the UK -> Vietnam route towards the camera.
  const mid = toVec(PLACES.uk, 1).add(toVec(PLACES.vietnam, 1)).normalize();
  const midLat = Math.asin(mid.y);
  const midLon = Math.atan2(mid.x, mid.z);
  const FACE_ELEVATION = (20 * Math.PI) / 180;
  // The route sits above the centre of the visible face, so the arc's lift
  // points up and out and reads as an arch rather than a flat line.
  const ROUTE_RISE = (22 * Math.PI) / 180;
  const baseTurn = -midLon;
  tilt.rotation.x = midLat - FACE_ELEVATION - ROUTE_RISE;
  globe.rotation.y = baseTurn;

  // ---- Globe ------------------------------------------------------------
  const sphere = new THREE.Mesh(
    new THREE.SphereGeometry(R, 64, 48),
    new THREE.MeshStandardMaterial({
      color: 0x15213a,
      roughness: 0.85,
      metalness: 0.05,
    }),
  );
  globe.add(sphere);

  // Graticule every 30 degrees, in the hairline colour.
  const graticule = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    for (let lon = -180; lon < 180; lon += 4) {
      graticule.push(
        toVec({ lat, lon }, R * 1.002),
        toVec({ lat, lon: lon + 4 }, R * 1.002),
      );
    }
  }
  for (let lon = -180; lon < 180; lon += 30) {
    for (let lat = -88; lat < 88; lat += 4) {
      graticule.push(
        toVec({ lat, lon }, R * 1.002),
        toVec({ lat: lat + 4, lon }, R * 1.002),
      );
    }
  }
  const gridLines = new THREE.LineSegments(
    new THREE.BufferGeometry().setFromPoints(graticule),
    new THREE.LineBasicMaterial({
      color: tokens.line,
      transparent: true,
      opacity: 0.8,
    }),
  );
  globe.add(gridLines);

  // Land as dots. Slate while the story runs, lit once delivered.
  const dotPositions = new Float32Array((LAND.length / 2) * 3);
  for (let i = 0; i < LAND.length; i += 2) {
    const v = toVec({ lat: LAND[i] / 10, lon: LAND[i + 1] / 10 }, R * 1.006);
    dotPositions.set([v.x, v.y, v.z], (i / 2) * 3);
  }
  const dotGeometry = new THREE.BufferGeometry();
  dotGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(dotPositions, 3),
  );
  // Map dots, not a model: slate while the story runs, lit pale blue once
  // the sample is delivered.
  const dotIdle = new THREE.Color(0x5f6f8a);
  const dotLit = new THREE.Color(0xa9d9ee);
  const dotMaterial = new THREE.PointsMaterial({
    color: dotIdle,
    size: 1.25,
    sizeAttenuation: true,
  });
  globe.add(new THREE.Points(dotGeometry, dotMaterial));

  // ---- Text and card textures --------------------------------------------
  const canvasTexture = (key, width, height, paint) => {
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    paint(c.getContext("2d"));
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    textures.set(key, texture);
    return texture;
  };

  // A sprite created without a map ignores one assigned later unless the
  // material is flagged for recompilation.
  const setMap = (material, texture) => {
    if (material.map === texture) return;
    material.map = texture;
    material.needsUpdate = true;
  };

  const sprite = (parent, width, height, center = [0.5, 0.5]) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({ transparent: true, depthTest: false }),
    );
    s.scale.set(width, height, 1);
    s.center.set(...center);
    parent.add(s);
    return s;
  };

  const labelTexture = (text) =>
    canvasTexture(`label-${text}`, 320, 96, (ctx) => {
      ctx.font = `600 40px ${fontFamily}`;
      ctx.textBaseline = "middle";
      ctx.fillStyle = tokens.ink;
      ctx.fillText(text.toUpperCase(), 8, 50);
    });

  const dotTexture = (lit) =>
    canvasTexture(`dot-${lit}`, 64, 64, (ctx) => {
      ctx.fillStyle = lit ? "#22d3ee" : "#94a3b8";
      ctx.beginPath();
      ctx.arc(32, 32, 9, 0, Math.PI * 2);
      ctx.fill();
      if (lit) {
        ctx.strokeStyle = "#22d3ee";
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(32, 32, 24, 0, Math.PI * 2);
        ctx.stroke();
      }
    });

  // Drawing card: a white sheet with two small views and a revision label.
  // rev "A" or "B"; cloud 0 to 1 draws the revision cloud on one view.
  const cardTexture = (rev, cloud) =>
    canvasTexture(`card-${rev}-${cloud}`, 300, 380, (ctx) => {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(0, 0, 300, 380, 14);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.font = `600 20px ${fontFamily}`;
      ctx.fillText("DRAWING", 28, 48);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.strokeRect(40, 80, 220, 100);
      ctx.strokeRect(90, 102, 120, 56);
      ctx.strokeRect(40, 200, 220, 60);
      ctx.beginPath();
      ctx.arc(150, 230, 18, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(28, 292);
      ctx.lineTo(272, 292);
      ctx.stroke();
      ctx.fillStyle = "#0f172a";
      ctx.font = `400 40px ${fontFamily}`;
      ctx.fillText(`Rev ${rev}`, 28, 346);
      if (cloud > 0) {
        // Scalloped cloud round the lower view, drawn on clockwise.
        ctx.strokeStyle = "#0891b2";
        ctx.lineWidth = 5;
        const cx = 150;
        const cy = 230;
        const rx = 132;
        const ry = 52;
        const bumps = 18;
        const shown = Math.ceil(bumps * cloud);
        for (let i = 0; i < shown; i++) {
          const a = (i / bumps) * Math.PI * 2;
          const b = ((i + 1) / bumps) * Math.PI * 2;
          const x1 = cx + rx * Math.cos(a);
          const y1 = cy + ry * Math.sin(a);
          const x2 = cx + rx * Math.cos(b);
          const y2 = cy + ry * Math.sin(b);
          const mx = (x1 + x2) / 2;
          const my = (y1 + y2) / 2;
          const r = Math.hypot(x2 - x1, y2 - y1) / 2;
          const angle = Math.atan2(y2 - y1, x2 - x1);
          ctx.beginPath();
          ctx.arc(mx, my, r, angle + Math.PI, angle + Math.PI * 2);
          ctx.stroke();
        }
        if (cloud >= 1) {
          // Revision triangle.
          ctx.beginPath();
          ctx.moveTo(250, 316);
          ctx.lineTo(272, 354);
          ctx.lineTo(228, 354);
          ctx.closePath();
          ctx.stroke();
          ctx.fillStyle = "#0891b2";
          ctx.font = `600 22px ${fontFamily}`;
          ctx.fillText("B", 243, 348);
        }
      }
    });

  const queryTexture = () =>
    canvasTexture("query", 128, 128, (ctx) => {
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(64, 60, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = tokens.ink;
      ctx.font = `600 40px ${fontFamily}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("Q1", 64, 62);
    });

  const reportTexture = (ticked) =>
    canvasTexture(`report-${ticked}`, 480, 600, (ctx) => {
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.roundRect(0, 0, 480, 600, 16);
      ctx.fill();
      ctx.fillStyle = "#475569";
      ctx.font = `600 22px ${fontFamily}`;
      ctx.fillText("INSPECTION REPORT", 40, 70);
      ctx.fillStyle = "#0f172a";
      ctx.font = `300 40px ${fontFamily}`;
      ctx.fillText("Sample checked", 40, 128);
      findings.forEach((name, i) => {
        const y = 226 + i * 112;
        ctx.strokeStyle = "#cbd5e1";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(40, y - 50);
        ctx.lineTo(440, y - 50);
        ctx.stroke();
        ctx.fillStyle = "#0f172a";
        ctx.font = `400 32px ${fontFamily}`;
        ctx.fillText(name, 40, y);
        ctx.fillStyle = "#475569";
        ctx.font = `600 20px ${fontFamily}`;
        ctx.fillText("AGAINST DRAWING", 40, y + 34);
        if (i < ticked) {
          ctx.strokeStyle = "#0e7490";
          ctx.lineWidth = 6;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          ctx.moveTo(396, y - 6);
          ctx.lineTo(410, y + 8);
          ctx.lineTo(436, y - 22);
          ctx.stroke();
        }
      });
      ctx.strokeStyle = "#cbd5e1";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(40, 512);
      ctx.lineTo(440, 512);
      ctx.stroke();
      ctx.fillStyle = "#475569";
      ctx.font = `600 20px ${fontFamily}`;
      ctx.fillText("PHOTOS ATTACHED", 40, 556);
    });

  const tickTexture = () =>
    canvasTexture("tick", 96, 96, (ctx) => {
      ctx.fillStyle = "#0f172a";
      ctx.strokeStyle = "#22d3ee";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(48, 48, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(32, 50);
      ctx.lineTo(43, 61);
      ctx.lineTo(64, 36);
      ctx.stroke();
    });

  const pulseTexture = () =>
    canvasTexture("pulse", 64, 64, (ctx) => {
      const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, "rgba(34, 211, 238, 1)");
      g.addColorStop(0.35, "rgba(34, 211, 238, 0.6)");
      g.addColorStop(1, "rgba(34, 211, 238, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 64, 64);
    });

  // ---- Story layer: faded out as a set in the showcase --------------------
  const story = [];
  let storyFade = 1;
  const inStory = (node, materials) => {
    const entry = { node, materials, base: 0 };
    story.push(entry);
    return entry;
  };
  const applyFade = () => {
    story.forEach(({ node, materials, base }) => {
      const opacity = base * storyFade;
      materials.forEach((material) => {
        material.opacity = opacity;
      });
      node.visible = opacity > 0.001;
    });
  };

  // ---- Places -----------------------------------------------------------
  // Label anchors are sprite centres, so each label keeps its place beside
  // its marker on screen however the globe is turned.
  const labelCentre = {
    uk: [1.08, -0.1],
    thailand: [1.06, 0.95],
    vietnam: [-0.12, -0.35],
  };
  const markers = {};
  Object.entries(PLACES).forEach(([key, place]) => {
    const at = toVec(place, R * 1.01);
    const dot = sprite(globe, 4.2, 4.2);
    dot.position.copy(at);
    const label = sprite(globe, 16, 4.8, labelCentre[key]);
    label.position.copy(at);
    setMap(label.material, labelTexture(place.label));
    markers[key] = { dot, label };
  });

  // ---- Arcs ---------------------------------------------------------------
  const arcPoints = (a, b, height, count = 96) => {
    const va = toVec(a, 1);
    const vb = toVec(b, 1);
    const angle = va.angleTo(vb);
    const axis = new THREE.Vector3().crossVectors(va, vb).normalize();
    return Array.from({ length: count + 1 }, (_, i) => {
      const s = i / count;
      const v = va.clone().applyAxisAngle(axis, angle * s);
      return v.multiplyScalar(R * (1.01 + height * Math.sin(Math.PI * s)));
    });
  };
  const mainArc = arcPoints(PLACES.uk, PLACES.thailand, 0.32);
  const branchArc = arcPoints(PLACES.thailand, PLACES.vietnam, 0.08, 32);

  // Point at fraction s of an arc (0 at its start, 1 at its end).
  const along = (points, s) => {
    const x = clamp01(s) * (points.length - 1);
    const i = Math.min(points.length - 2, Math.floor(x));
    return points[i].clone().lerp(points[i + 1], x - i);
  };
  const partial = (points, s) => {
    if (s <= 0) return [];
    const n = Math.max(1, Math.ceil(s * (points.length - 1)));
    return [...points.slice(0, n), along(points, s)];
  };

  const mainLine = stroke(tokens.cyan, 2.6);
  const branchLine = stroke(tokens.cyan, 2.2);
  globe.add(mainLine, branchLine);
  toDispose.push(mainLine, branchLine);

  // ---- Travelling items ---------------------------------------------------
  const card = sprite(globe, 15, 19);
  const cardFade = inStory(card, [card.material]);
  const query = sprite(globe, 6.5, 6.5);
  setMap(query.material, queryTexture());
  const queryFade = inStory(query, [query.material]);

  // Landing-loop pulses, two each way on the main arc, one each way on the
  // branch. Hidden outside the showcase.
  const pulses = Array.from({ length: 6 }, () => {
    const p = sprite(globe, 4.5, 4.5);
    setMap(p.material, pulseTexture());
    p.visible = false;
    return p;
  });

  // ---- Sample part (turned flanged bush) ---------------------------------
  const sample = new THREE.Group();
  sample.position.set(60, 14, 22);
  sample.scale.setScalar(0.62);
  sample.rotation.set(0.35, 0, -0.18);
  object.add(sample);
  // Raw cast iron as it arrives; machined bright, shaded with edges, once it
  // passes (scenes/finish.js).
  const skin = metal(THREE, METAL.iron, { transparent: true, side: THREE.FrontSide });
  const sampleInk = edgeInk(THREE, { transparent: true });
  const v2 = (r, y) => new THREE.Vector2(r, y);
  const bush = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        v2(6, 0),
        v2(17, 0),
        v2(17, 5),
        v2(11, 5),
        v2(11, 24),
        v2(6, 24),
        v2(6, 0),
      ],
      72,
    ),
    skin,
  );
  withEdges(THREE, bush, sampleInk);
  sample.add(bush);
  const sampleFade = inStory(sample, [skin, sampleInk]);
  const ticks = [
    [17, 2.5, 0],
    [11, 18, 0],
    [0, 24, 0],
  ].map(([r, y]) => {
    const t = sprite(sample, 5.2, 5.2);
    setMap(t.material, tickTexture());
    t.position.set(r * 0.5, y, r * 0.87 + 1);
    return { sprite: t, fade: inStory(t, [t.material]) };
  });

  // ---- Report page (fixed companion in the showcase) ----------------------
  const report = sprite(object, 36, 45);
  report.position.set(-82, 46, 0);

  // ---- Update -------------------------------------------------------------
  function update(t) {
    // Arcs.
    setPath(mainLine, partial(mainArc, easeInOut(ramp(t, 0.2, 1.3))));
    setPath(branchLine, partial(branchArc, easeInOut(ramp(t, 10.8, 11.6))));

    // Markers: UK lit from the start, Thailand when the card arrives,
    // Vietnam when its branch arrives.
    const lit = {
      uk: t >= 0.2,
      thailand: t >= 2.8,
      vietnam: t >= 11.6,
    };
    Object.entries(markers).forEach(([key, { dot, label }]) => {
      setMap(dot.material, dotTexture(lit[key]));
      dot.material.opacity = key === "vietnam" ? lerp(0.55, 1, ramp(t, 11.0, 11.6)) : 1;
      label.material.opacity = key === "vietnam" ? ramp(t, 10.9, 11.6) : 1;
      label.visible = label.material.opacity > 0.001;
    });

    // Drawing card: Rev A out, wait at the factory, Rev B out.
    let cardAt = null;
    let rev = "A";
    let cloud = 0;
    let cardOn = 0;
    if (t < 3.6) {
      const s = easeInOut(ramp(t, 1.4, 2.8));
      cardAt = along(mainArc, s);
      cardOn = ramp(t, 1.1, 1.4) * (1 - ramp(t, 3.0, 3.4));
    } else {
      // Revised at the UK end, then sent.
      cloud = ramp(t, 4.4, 5.3);
      rev = t >= 5.4 ? "B" : "A";
      const s = easeInOut(ramp(t, 5.6, 6.8));
      cardAt = along(mainArc, s);
      cardOn = ramp(t, 4.0, 4.4) * (1 - ramp(t, 7.0, 7.4));
    }
    const cloudStep = Math.round(cloud * 6) / 6;
    setMap(card.material, cardTexture(rev, cloudStep));
    if (cardAt) card.position.copy(cardAt).addScaledVector(cardAt.clone().normalize(), 11);
    cardFade.base = cardOn;

    // Query: Thailand -> UK.
    const q = easeInOut(ramp(t, 3.2, 4.4));
    const qAt = along(mainArc, 1 - q);
    query.position.copy(qAt).addScaledVector(qAt.clone().normalize(), 4);
    queryFade.base = window01(t, 3.2, 4.4);

    // Sample.
    const sampleIn = easeOut(ramp(t, 7.4, 8.0));
    sampleFade.base = sampleIn;
    sample.position.y = lerp(6, 14, sampleIn);
    const finish = easeInOut(ramp(t, 10.6, 11.4));
    finishAt(skin, METAL.bright, finish);
    ticks.forEach(({ sprite: s, fade }, i) => {
      const at = 8.0 + i * 0.8;
      const pop = easeOut(ramp(t, at, at + 0.3));
      fade.base = pop * sampleIn;
      const size = 7.5 * lerp(1.4, 1, pop);
      s.scale.set(size, size, 1);
    });

    // Globe dots light with the sample: a status, not a finish.
    dotMaterial.color.copy(dotIdle).lerp(dotLit, finish);

    // Report.
    const reportIn = easeOut(ramp(t, 11.0, 11.6));
    const ticked = t >= 12.2 ? 3 : t >= 11.95 ? 2 : t >= 11.7 ? 1 : 0;
    setMap(report.material, reportTexture(ticked));
    report.material.opacity = reportIn;
    report.visible = reportIn > 0.001;
    report.position.x = lerp(-90, -82, reportIn);

    applyFade();
  }

  // Showcase: the globe rocks about its axis and pulses run both ways along
  // the arcs. `spin` is the stage's turning angle, one turn per spinPeriod.
  function view({ spin, showcase }) {
    globe.rotation.y = baseTurn + showcase * ROCK * Math.sin(spin);
    storyFade = 1 - showcase;
    applyFade();
    const phase = spin / (Math.PI * 2);
    const runs = [
      [mainArc, 0, false],
      [mainArc, 0.5, false],
      [mainArc, 0.25, true],
      [mainArc, 0.75, true],
      [branchArc, 0, false],
      [branchArc, 0.5, true],
    ];
    pulses.forEach((pulse, i) => {
      const [points, offset, back] = runs[i];
      const s = (phase * 3 + offset) % 1;
      pulse.position.copy(along(points, back ? 1 - s : s));
      // Fade in and out at the ends so pulses do not pop.
      pulse.material.opacity = showcase * Math.min(1, s * 8, (1 - s) * 8);
      pulse.visible = showcase > 0.001;
    });
  }

  return {
    object,
    update,
    view,
    camera: {
      target: new THREE.Vector3(-8, CENTRE_Y - 2, 0),
      distance: 300,
      elevation: FACE_ELEVATION,
      swing: (6 * Math.PI) / 180,
      period: 15,
      showcaseElevation: FACE_ELEVATION,
      spinPeriod: 24,
      // Frame 03: the camera drops and moves in a little, towards the sample.
      at(t) {
        const k = easeInOut(ramp(t, 6.8, 7.8));
        return {
          target: new THREE.Vector3(-8, lerp(CENTRE_Y - 2, 38, k), 0),
          distance: lerp(300, 286, k),
        };
      },
    },
    dispose() {
      textures.forEach((texture) => texture.dispose());
      toDispose.forEach((line) => {
        line.geometry.dispose();
        line.material.dispose();
      });
    },
  };
}

