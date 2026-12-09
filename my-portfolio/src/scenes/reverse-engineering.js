// Reverse engineering scroll scene: a small end-suction centrifugal pump
// (slate) is swept by a cyan scan plane into a point cloud, measured
// (centreline, then Ø165 across the suction flange, the 132 port centre
// height and Ø120 across the impeller), rebuilt as a parametric model in
// white line-work, finished in ice-blue, and exploded along its shaft axis
// into its seven parts, each labelled. The cloud includes the impeller
// inside the casing: a curved vane is the kind of shape that gets scanned,
// not measured with callipers. Every value is a function of t, so the scene
// can be scrubbed in either direction.
//
// Units are millimetres in the pump's own frame (foot on y = 0, shaft axis
// along x at y = 132, suction towards +x). The whole scene is scaled by
// STORY (or SHOWCASE in the landing loop) to world units.
//
// Timeline (scene seconds):
//   0.0  the physical pump, slate
//   3.2  the scan plane sweeps down; above it the solid becomes points
//   5.0  dashed centreline, then Ø165, 132 and Ø120, one at a time
//   6.9  the model draws on in white line-work, bottom to top; cloud fades
//   8.9  the model turns ice-blue, the line-work and dimensions fade
//  10.6  exploded along the shaft: bolts out, casing forward, then the nut,
//        back cover, seal and shaft
//  12.2  part labels arrive
//  13.5  END: everything settled (the landing loop and About reel pose)

import { stroke, setSegments, setPath } from "./lines";
import {
  PUMP,
  PUMP_PARTS,
  boltCentres,
  pumpAssembly,
  PUMP_FINISH,
  pumpGeometries,
} from "./parts/pump";

const RAD = Math.PI / 180;
export const END = 13.5;

const STORY = 0.5; // world units per mm in the story
const SHOWCASE = 0.4; // and in the landing loop

// Camera pendulum, as the video: ±22° over its 15 s period.
const SWING = 22 * RAD;
const PERIOD = 15;
const ELEVATION = 24 * RAD;
const azimuthAt = (t) => SWING * Math.sin((2 * Math.PI * t) / PERIOD);
// The story turns the pump towards its suction side, so the volute's
// spiral and the impeller's vanes face the camera rather than sitting
// edge-on. The pendulum swings about this.
const YAW = -42 * RAD;

const H = PUMP.axisHeight;

// Explode: each part's travel along the shaft axis (mm) and when it moves.
// Bolts come out first, then the casing pulls forward off the rotating
// parts, then the nut, back cover, seal and shaft follow.
const EXPLODE = {
  bolts: { x: -110, from: 10.6, to: 11.3 },
  casing: { x: 140, from: 10.9, to: 11.7 },
  nut: { x: 20, from: 11.3, to: 11.9 },
  impeller: { x: 0, from: 0, to: 1 },
  cover: { x: -70, from: 11.4, to: 12.1 },
  seal: { x: -15, from: 11.5, to: 12.1 },
  shaft: { x: -185, from: 11.6, to: 12.4 },
};
// Centre of the assembly along x (mm), assembled and exploded, for the
// story camera and the landing loop's turn.
const CENTRE = { assembled: -10, exploded: -2 };

// Scan plane: starts above the discharge flange, ends below the foot.
const SCAN_TOP = 300;
const SCAN_BOTTOM = -3;
const SCAN = { x0: -112, x1: 92, z0: -128, z1: 168 };

// Point budget per part (the casing hides most of the rest).
const BUDGET = { casing: 3600, impeller: 1600, cover: 800, bolts: 200, shaft: 200 };

const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const ramp = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const easeInOut = (x) => x * x * (3 - 2 * x);
const lerp = (a, b, x) => a + (b - a) * x;

// Dimension placement: extension lines first, then the dimension line from
// its middle outwards, then the value.
const DIM_TIMES = { flange: 5.35, height: 5.8, impeller: 6.25 };
const placeDim = (t, start) => ({
  extension: ramp(t, start, start + 0.15),
  line: ramp(t, start + 0.12, start + 0.3),
  value: ramp(t, start + 0.26, start + 0.4),
});

export function paramsAt(t) {
  const sweep = easeInOut(ramp(t, 3.2, 5.0));
  const explode = {};
  Object.entries(EXPLODE).forEach(([name, { from, to }]) => {
    explode[name] = easeInOut(ramp(t, from, to));
  });
  return {
    scanIn: ramp(t, 3.0, 3.2) * (1 - ramp(t, 5.0, 5.25)),
    scanY: lerp(SCAN_TOP, SCAN_BOTTOM, sweep),
    sweep,
    // The solid is cut away above the plane; once the plane is past, gone.
    slate: t < 3.2 ? 1 : sweep < 1 ? 1 : 0,
    cloud: (t >= 3.2 ? 1 : 0) * (1 - ramp(t, 7.4, 8.6)),
    centreline: ramp(t, 5.0, 5.3),
    flange: placeDim(t, DIM_TIMES.flange),
    height: placeDim(t, DIM_TIMES.height),
    impeller: placeDim(t, DIM_TIMES.impeller),
    dimFade: 1 - ramp(t, 9.0, 9.5),
    // Height (mm) the line-work has reached, bottom to top.
    draw: lerp(-1, 284, easeInOut(ramp(t, 6.9, 8.6))),
    lineFade: 1 - ramp(t, 9.3, 9.9),
    finish: easeInOut(ramp(t, 8.9, 9.8)),
    explode,
    // The whole explode, for the camera and the centreline's reach.
    opened: easeInOut(ramp(t, 10.6, 12.4)),
    labels: ramp(t, 12.2, 12.8),
  };
}

// Small seeded random generator, so the point cloud is the same every load.
function seeded(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

export function create({ THREE, tokens, fontFamily }) {
  // object: everything, scaled to world units. body: what turns in the
  // landing loop. pump: the parts and their overlays, shifted in x so the
  // landing loop turns about the exploded assembly's centre.
  const object = new THREE.Group();
  const body = new THREE.Group();
  const pump = new THREE.Group();
  object.add(body);
  body.add(pump);
  const textures = new Map();
  const geometries = pumpGeometries(THREE);
  const extras = [];
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  const PUMP_IRON = PUMP_FINISH.iron;
  const PUMP_SILVER = PUMP_FINISH.silver;
  const EDGE_INK = PUMP_FINISH.edge;

  // ---- The physical pump (slate) -----------------------------------------
  // Cut away above the scan plane: fragments higher than uScanY (world) are
  // discarded. Double-sided, so the cut shows the pump's inside.
  const scanUniform = { value: 1e6 };
  const slateSkin = new THREE.MeshStandardMaterial({
    // Cast iron: dark, matt grey.
    color: PUMP_IRON,
    roughness: 0.75,
    metalness: 0.1,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  // The scan cut applies to the faces and to their edge lines alike.
  const cutAtScan = (material, key) => {
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uScanY = scanUniform;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vScanY;")
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvScanY = (modelMatrix * vec4(transformed, 1.0)).y;"
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nuniform float uScanY;\nvarying float vScanY;"
        )
        .replace("void main() {", "void main() {\n  if (vScanY > uScanY) discard;");
    };
    material.customProgramCacheKey = () => key;
  };
  cutAtScan(slateSkin, "reverse-engineering-scan");
  const slateEdges = new THREE.LineBasicMaterial({ color: EDGE_INK });
  cutAtScan(slateEdges, "reverse-engineering-scan-edges");
  const found = pumpAssembly(THREE, geometries, slateSkin, slateEdges);
  const slate = found.group;
  pump.add(slate);

  // ---- The model (ice-blue) ----------------------------------------------
  const blueSkin = new THREE.MeshStandardMaterial({
    // Machined stainless / aluminium: light brushed silver. No environment
    // map in the stage, so metalness stays low or it renders black.
    color: PUMP_SILVER,
    roughness: 0.38,
    metalness: 0.3,
    // A little self-light, so faces turned from the key light stay light.
    emissive: PUMP_SILVER,
    emissiveIntensity: 0.1,
    transparent: true,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
  });
  const blueEdges = new THREE.LineBasicMaterial({ color: EDGE_INK, transparent: true });
  const model = pumpAssembly(THREE, geometries, blueSkin, blueEdges);
  const blue = model.group;
  pump.add(blue);

  // Each mesh's matrix in the pump frame, assembled.
  const placed = (name) => {
    const part = found.parts[name];
    part.updateMatrix();
    if (!part.isGroup) return [[part.geometry, part.matrix.clone()]];
    return part.children.map((child) => {
      child.updateMatrix();
      return [child.geometry, part.matrix.clone().multiply(child.matrix)];
    });
  };

  // ---- Point cloud ---------------------------------------------------------
  // Points on each part's outer faces, area-weighted, to a budget per part,
  // then sorted top down so the draw range reveals exactly the points above
  // the scan plane. keep(p) tests a triangle's centre in the part's own frame
  // (axis on x at y = 0).
  const keep = {
    casing: (p) => {
      const rho = Math.hypot(p.y, p.z);
      if (rho < PUMP.voluteInner + 1 && Math.abs(p.x) < 23.9) return false;
      if (rho < PUMP.suctionBore + 0.5) return false;
      if (p.x < PUMP.flangeBack + 0.1) return false;
      if (Math.hypot(p.x, p.z - PUMP.dischargeZ) < PUMP.dischargeBore + 0.5 && p.y > 30)
        return false;
      return true;
    },
    impeller: (p) => Math.hypot(p.y, p.z) > PUMP.seat + 0.6 && p.x > PUMP.shroudBack + 0.5,
    cover: (p) =>
      p.x < PUMP.coverFlangeFront - 0.1 &&
      !(Math.hypot(p.y, p.z) < PUMP.chamber + 0.5 && p.x > PUMP.chamberBottom - 0.1),
    bolts: (p) => p.x < PUMP.coverFlangeBack - 0.5,
    shaft: (p) => p.x < PUMP.coverBack,
  };
  const cloudPoints = (() => {
    const random = seeded(1729);
    const points = [];
    const a = V(0, 0, 0);
    const b = V(0, 0, 0);
    const c = V(0, 0, 0);
    const ab = V(0, 0, 0);
    const cb = V(0, 0, 0);
    const centre = V(0, 0, 0);
    Object.entries(BUDGET).forEach(([name, count]) => {
      const triangles = [];
      let total = 0;
      placed(name).forEach(([geometry, matrix]) => {
        // Bolts: keep() works in the bolt's own frame; others in the part's.
        const pos = geometry.attributes.position;
        for (let i = 0; i < pos.count; i += 3) {
          a.fromBufferAttribute(pos, i);
          b.fromBufferAttribute(pos, i + 1);
          c.fromBufferAttribute(pos, i + 2);
          centre.copy(a).add(b).add(c).divideScalar(3);
          if (!keep[name](centre)) continue;
          const area = cb.subVectors(c, b).cross(ab.subVectors(a, b)).length() / 2;
          if (area < 1e-6) continue;
          total += area;
          triangles.push([
            a.clone().applyMatrix4(matrix),
            b.clone().applyMatrix4(matrix),
            c.clone().applyMatrix4(matrix),
            total,
          ]);
        }
      });
      for (let i = 0; i < count; i++) {
        const pick = random() * total;
        let lo = 0;
        let hi = triangles.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (triangles[mid][3] < pick) lo = mid + 1;
          else hi = mid;
        }
        const [p, q, s] = triangles[lo];
        let u = random();
        let v = random();
        if (u + v > 1) {
          u = 1 - u;
          v = 1 - v;
        }
        points.push(
          p
            .clone()
            .addScaledVector(V(0, 0, 0).subVectors(q, p), u)
            .addScaledVector(V(0, 0, 0).subVectors(s, p), v)
        );
      }
    });
    return points.sort((m, k) => k.y - m.y);
  })();
  const POINTS = cloudPoints.length;
  const cloudGeometry = new THREE.BufferGeometry().setFromPoints(cloudPoints);
  extras.push(cloudGeometry);
  const cloud = new THREE.Points(
    cloudGeometry,
    new THREE.PointsMaterial({
      color: tokens.cyan,
      size: 1.8,
      sizeAttenuation: false,
      transparent: true,
      depthWrite: false,
    })
  );
  cloud.renderOrder = 1;
  pump.add(cloud);
  const cloudHeights = cloudPoints.map((p) => p.y);
  // Number of points above height y (heights are sorted, highest first).
  const pointsAbove = (y) => {
    let lo = 0;
    let hi = cloudHeights.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cloudHeights[mid] > y) lo = mid + 1;
      else hi = mid;
    }
    return lo;
  };

  // ---- Scan plane ------------------------------------------------------------
  const scan = new THREE.Group();
  const scanSheetGeometry = new THREE.PlaneGeometry(SCAN.x1 - SCAN.x0, SCAN.z1 - SCAN.z0);
  extras.push(scanSheetGeometry);
  const scanSheet = new THREE.Mesh(
    scanSheetGeometry,
    new THREE.MeshBasicMaterial({
      color: tokens.cyan,
      transparent: true,
      opacity: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
  scanSheet.rotation.x = -Math.PI / 2;
  scanSheet.position.set((SCAN.x0 + SCAN.x1) / 2, 0, (SCAN.z0 + SCAN.z1) / 2);
  scanSheet.renderOrder = 2;
  const scanEdge = stroke(tokens.cyan, 2);
  scanEdge.renderOrder = 3;
  setPath(scanEdge, [
    V(SCAN.x0, 0, SCAN.z0),
    V(SCAN.x1, 0, SCAN.z0),
    V(SCAN.x1, 0, SCAN.z1),
    V(SCAN.x0, 0, SCAN.z1),
    V(SCAN.x0, 0, SCAN.z0),
  ]);
  scan.add(scanSheet, scanEdge);
  pump.add(scan);

  // ---- Labels ----------------------------------------------------------------
  // White text on a navy plate, so it reads over the point cloud. The plate
  // is as wide as its text; the sprite keeps the texture's proportions.
  const LABEL_H = 112;
  const labelTexture = (text) => {
    const key = `label-${text}`;
    if (textures.has(key)) return textures.get(key);
    const c = document.createElement("canvas");
    const font = `500 58px ${fontFamily}`;
    let ctx = c.getContext("2d");
    ctx.font = font;
    const width = Math.ceil(ctx.measureText(text).width + 40);
    c.width = width + 8;
    c.height = LABEL_H;
    ctx = c.getContext("2d");
    ctx.font = font;
    ctx.fillStyle = "rgba(15, 23, 42, 0.88)";
    ctx.beginPath();
    ctx.roundRect(4, 12, width, 88, 16);
    ctx.fill();
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillStyle = tokens.ink;
    ctx.fillText(text, c.width / 2, 58);
    const texture = new THREE.CanvasTexture(c);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 8;
    textures.set(key, { texture, aspect: c.width / LABEL_H });
    return textures.get(key);
  };

  function label(text, height) {
    const { texture, aspect } = labelTexture(text);
    const sprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false })
    );
    sprite.scale.set(height * aspect, height, 1);
    sprite.renderOrder = 5;
    return sprite;
  }

  // ---- Dimensions ------------------------------------------------------------
  // Value height in mm: at least 12 px of text at a 520 x 390 canvas.
  const DIM_MM = 36;
  const ARROW = 8;
  const partial = (a, b, x) => [a, a.clone().lerp(b, x)];

  // extensions: [[from, to], ...] grow from the feature outwards.
  // line: [p, q], grown from its middle; arrows sit at p and q pointing
  // outwards, with wings along `side`. labelAt: the value's position.
  function dimension({ extensions, line, side, text, labelAt }) {
    const group = new THREE.Group();
    const pen = stroke(tokens.cyan, 2);
    pen.renderOrder = 4;
    const value = label(text, DIM_MM);
    value.position.copy(labelAt);
    group.add(pen, value);
    let built = null;
    let drawn = false;
    return {
      group,
      pen,
      set({ extension, line: grow, value: shown }, fade) {
        const key = `${extension.toFixed(3)}-${grow.toFixed(3)}`;
        if (key !== built) {
          built = key;
          const segments = [];
          if (extension > 0) {
            extensions.forEach(([a, b]) => segments.push(...partial(a, b, extension)));
          }
          if (grow > 0) {
            const [p, q] = line;
            const mid = p.clone().lerp(q, 0.5);
            segments.push(...partial(mid, p, grow), ...partial(mid, q, grow));
            if (grow >= 0.98) {
              [
                [p, q],
                [q, p],
              ].forEach(([tip, other]) => {
                const back = other.clone().sub(tip).normalize().multiplyScalar(ARROW);
                const wing = side.clone().multiplyScalar(ARROW * 0.38);
                segments.push(tip, tip.clone().add(back).add(wing));
                segments.push(tip, tip.clone().add(back).sub(wing));
              });
            }
          }
          setSegments(pen, segments);
          drawn = segments.length > 1;
        }
        pen.material.opacity = fade;
        pen.visible = drawn && fade > 0.001;
        value.material.opacity = shown * fade;
        value.visible = shown * fade > 0.001;
      },
    };
  }

  // Ø165: across the suction flange, just beyond its face.
  const F = PUMP.suctionFlange;
  const xF = PUMP.suctionFace + 28;
  const dFlange = dimension({
    extensions: [
      [V(PUMP.suctionFace + 2, H + F, 0), V(xF + 6, H + F, 0)],
      [V(PUMP.suctionFace + 2, H - F, 0), V(xF + 6, H - F, 0)],
    ],
    line: [V(xF, H - F, 0), V(xF, H + F, 0)],
    side: V(1, 0, 0),
    text: "Ø165",
    labelAt: V(xF + 40, H + 42, 0),
  });
  // 132: foot to shaft axis, behind the shaft's end.
  const xH = PUMP.shaftBack - 52;
  const dHeight = dimension({
    extensions: [
      [V(-34, 0, 0), V(xH - 6, 0, 0)],
      [V(PUMP.shaftBack - 2, H, 0), V(xH - 6, H, 0)],
    ],
    line: [V(xH, 0, 0), V(xH, H, 0)],
    side: V(1, 0, 0),
    text: "132",
    labelAt: V(xH - 32, H / 2, 0),
  });
  // Ø120: across the impeller's vane tips, inside the casing.
  const xI = (PUMP.shroudFront + PUMP.vaneFront) / 2;
  const R = PUMP.impeller;
  const dImpeller = dimension({
    extensions: [
      [V(xI - 2, H + R, 0), V(xI - 14, H + R, 0)],
      [V(xI - 2, H - R, 0), V(xI - 14, H - R, 0)],
    ],
    line: [V(xI, H - R, 0), V(xI, H + R, 0)],
    side: V(1, 0, 0),
    text: "Ø120",
    labelAt: V(xI, H - R - 26, 0),
  });
  const dims = [dFlange, dHeight, dImpeller];
  dims.forEach((d) => pump.add(d.group));

  // ---- Part labels ---------------------------------------------------------
  // Two rows, above and below the exploded pump, each with a leader to its
  // part. The rows sit square to the camera (on object, not turned with the
  // pump), so they keep their spacing whatever the pump's yaw. at: the
  // label's centre, in mm on object. anchor: a point on the part in the pump
  // frame, assembled; the leader meets it after the explode.
  const PART_MM = 36;
  const TOP = 330;
  const BOTTOM = -44;
  const labelSpec = [
    { part: "cover", text: "Back cover", at: [-165, TOP], anchor: [-38, H + PUMP.flange, 0] },
    { part: "impeller", text: "Impeller", at: [-30, TOP], anchor: [-8, H + R, 0] },
    { part: "casing", text: "Casing", at: [120, TOP], anchor: [0, H + PUMP.dischargeFace + 0.5, PUMP.dischargeZ + 48] },
    { part: "shaft", text: "Shaft", at: [-300, BOTTOM], anchor: [-80, H - PUMP.shaft, 0] },
    { part: "bolts", text: "Bolts", at: [-226, BOTTOM], anchor: [-48, H - 40.6, 97.9] },
    { part: "seal", text: "Mechanical seal", at: [-112, BOTTOM], anchor: [-40, H - PUMP.sealOuter, 0] },
    { part: "nut", text: "Impeller nut", at: [30, BOTTOM], anchor: [22, H - 10, 4] },
  ];
  const tags = new THREE.Group();
  object.add(tags);
  const up = V(0, 1, 0);
  const partLabels = labelSpec.map((spec) => {
    const sprite = label(spec.text, PART_MM);
    sprite.position.set(spec.at[0], spec.at[1], 0);
    tags.add(sprite);
    // The anchor, exploded, turned by the story's yaw into object's frame.
    const anchor = V(spec.anchor[0] + EXPLODE[spec.part].x, spec.anchor[1], spec.anchor[2]).applyAxisAngle(up, YAW);
    // Leader from the plate's edge nearest the pump.
    const edge = V(spec.at[0], spec.at[1] + (spec.at[1] > H ? -1 : 1) * PART_MM * 0.4, 0);
    return { sprite, edge, anchor };
  });
  const leaders = stroke(tokens.ink, 1.2);
  leaders.renderOrder = 4;
  setSegments(
    leaders,
    partLabels.flatMap(({ edge, anchor }) => [edge, anchor])
  );
  tags.add(leaders);

  // ---- Line-work ---------------------------------------------------------------
  // Feature edges of every part, assembled, drawn on bottom to top. The
  // solids are not there yet, so the impeller shows inside the casing.
  const edges = [];
  PUMP_PARTS.forEach((name) =>
    placed(name).forEach(([geometry, matrix]) => {
      const edgeGeometry = new THREE.EdgesGeometry(geometry, 20);
      const pos = edgeGeometry.attributes.position;
      for (let i = 0; i < pos.count; i += 2) {
        const p = V(pos.getX(i), pos.getY(i), pos.getZ(i)).applyMatrix4(matrix);
        const q = V(pos.getX(i + 1), pos.getY(i + 1), pos.getZ(i + 1)).applyMatrix4(matrix);
        edges.push(p.y <= q.y ? [p, q] : [q, p]);
      }
      edgeGeometry.dispose();
    })
  );
  edges.sort((m, k) => m[0].y - k[0].y);
  const linework = stroke(tokens.ink, 1.4);
  linework.renderOrder = 3;
  pump.add(linework);
  // Turned faces have no feature edges, so their outlines are drawn as two
  // silhouette lines facing the camera. Along the shaft: [radius, x0, x1].
  const P = PUMP;
  const alongX = [
    [P.thread, P.hubFront, P.shaftFront],
    [P.seat, P.hubBack, P.hubFront],
    [P.shaft, P.shaftBack, P.hubBack],
    [P.hub, P.hubBack, P.hubFront - 6],
    [P.impeller, P.shroudBack + 1.5, P.shroudFront],
    [P.sealOuter, -46, -34],
    [P.seatOuter, P.chamberBottom, -47],
    [P.coverBoss, P.coverBack, P.coverFlangeBack],
    [P.flange, P.coverFlangeBack, P.coverFlangeFront],
    [P.flange, P.flangeBack, -P.width / 2],
    [P.suctionNozzle, P.width / 2 + 4, P.suctionFace - P.flangeThickness],
    [P.suctionFlange, P.suctionFace - P.flangeThickness, P.suctionFace],
  ];
  // Upright, on the discharge axis: [radius, y0, y1] above the shaft axis.
  const upright = [
    [P.dischargeNozzle, 0, P.dischargeFace - P.flangeThickness],
    [P.dischargeFlange, P.dischargeFace - P.flangeThickness, P.dischargeFace],
  ];
  let drawnTo = null;
  function drawLinework(height, azimuth) {
    const key = `${height.toFixed(2)}-${azimuth.toFixed(4)}`;
    if (key === drawnTo) return;
    drawnTo = key;
    const segments = [];
    for (const [p, q] of edges) {
      if (p.y > height) break;
      if (q.y <= height) segments.push(p, q);
      else segments.push(p, p.clone().lerp(q, (height - p.y) / (q.y - p.y)));
    }
    // Along x, the silhouette is where the surface normal (0, cos a, sin a)
    // is square to the view direction (sin az cos el, sin el, cos az cos el).
    const norm = Math.hypot(Math.cos(azimuth) * Math.cos(ELEVATION), Math.sin(ELEVATION));
    const cy = (Math.cos(azimuth) * Math.cos(ELEVATION)) / norm;
    const cz = -Math.sin(ELEVATION) / norm;
    alongX.forEach(([r, x0, x1]) => {
      [1, -1].forEach((side) => {
        const y = H + side * r * cy;
        if (y > height) return;
        segments.push(V(x0, y, side * r * cz), V(x1, y, side * r * cz));
      });
    });
    const across = V(Math.cos(azimuth), 0, -Math.sin(azimuth));
    upright.forEach(([r, y0, y1]) => {
      const bottom = H + y0;
      if (bottom > height) return;
      const top = Math.min(H + y1, height);
      [r, -r].forEach((side) => {
        const at = across.clone().multiplyScalar(side);
        at.z += P.dischargeZ;
        segments.push(at.clone().setY(bottom), at.clone().setY(top));
      });
    });
    setSegments(linework, segments);
  }

  // ---- Centreline ----------------------------------------------------------
  // Dashed, on the shaft axis. Hidden where it runs inside a solid, so in
  // the exploded view it shows in the gaps between the parts.
  const centreline = stroke(tokens.cyan, 2, true, {
    dashSize: 9,
    gapSize: 5.5,
    depthTest: true,
    depthWrite: false,
  });
  centreline.renderOrder = 4;
  pump.add(centreline);
  let centreTo = null;
  function drawCentreline(grow, opened) {
    const left = lerp(-128, -305, opened);
    const right = lerp(106, 236, opened);
    const x = lerp(left, right, grow);
    const key = `${x.toFixed(2)}-${left.toFixed(2)}`;
    if (key !== centreTo) {
      centreTo = key;
      setSegments(centreline, grow > 0 ? [V(left, H, 0), V(x, H, 0)] : []);
    }
  }

  // ---- Apply -----------------------------------------------------------------
  let time = 0;
  let showcaseOn = false;
  let spin = 0;

  function apply() {
    const p = paramsAt(showcaseOn ? END : time);
    const scale = showcaseOn ? SHOWCASE : STORY;
    object.scale.setScalar(scale);
    body.rotation.y = showcaseOn ? spin : YAW;
    // The landing loop turns about the exploded assembly's centre.
    pump.position.x = showcaseOn ? -CENTRE.exploded : 0;

    // Physical pump and scan.
    slate.visible = !showcaseOn && p.slate > 0;
    scanUniform.value = time < 3.2 ? 1e6 : p.scanY * scale;
    scan.visible = !showcaseOn && p.scanIn > 0.001;
    scan.position.y = p.scanY;
    scanSheet.material.opacity = 0.1 * p.scanIn;
    scanEdge.material.opacity = p.scanIn;

    // Point cloud: the points above the plane, fading as the model draws.
    const cloudOn = !showcaseOn && p.cloud > 0.001;
    cloud.visible = cloudOn;
    if (cloudOn) {
      cloud.geometry.setDrawRange(0, p.sweep < 1 ? pointsAbove(p.scanY) : POINTS);
      cloud.material.opacity = 0.8 * p.cloud;
    }

    // Dimensions.
    const dimFade = showcaseOn ? 0 : p.dimFade;
    dFlange.set(p.flange, dimFade);
    dHeight.set(p.height, dimFade);
    dImpeller.set(p.impeller, dimFade);

    // Line-work.
    const lines = showcaseOn ? 0 : p.lineFade * (p.draw > -1 ? 1 : 0);
    // Silhouettes want the camera's azimuth in the pump's own frame.
    if (lines > 0.001) drawLinework(p.draw, azimuthAt(time) - YAW);
    linework.visible = lines > 0.001 && p.draw > -1;
    linework.material.opacity = lines;

    // The model and its explosion.
    const solid = showcaseOn ? 1 : p.finish;
    blue.visible = solid > 0.001;
    blueSkin.opacity = solid;
    blueEdges.opacity = solid;
    blueSkin.depthWrite = solid > 0.99;
    blueSkin.transparent = solid < 0.999;
    PUMP_PARTS.forEach((name) => {
      model.parts[name].position.x = EXPLODE[name].x * p.explode[name];
    });

    // Part labels: story only; the landing loop turns without callouts.
    const shown = showcaseOn ? 0 : p.labels;
    partLabels.forEach(({ sprite }) => {
      sprite.material.opacity = shown;
      sprite.visible = shown > 0.001;
    });
    leaders.material.opacity = shown;
    leaders.visible = shown > 0.001;

    // No centreline in the landing loop: the pump turns on its own.
    drawCentreline(showcaseOn ? 0 : p.centreline, p.opened);
  }

  function update(t) {
    time = t;
    apply();
  }

  // Landing loop, independent of scene time: the finished pump in its
  // exploded view, turning, with no centreline or labels.
  function view({ spin: angle, showcase }) {
    const on = showcase > 0.5;
    spin = angle;
    if (on !== showcaseOn) {
      showcaseOn = on;
      apply();
    } else if (on) {
      body.rotation.y = spin;
    }
  }

  // Story camera: follows the scan down, then pulls back and along the
  // shaft to take in the exploded parts and their labels.
  const storyAt = (t) => {
    const open = easeInOut(ramp(t, 10.6, 12.4));
    // The aim drops with the scan plane, so its near edge stays in frame
    // as it reaches the floor.
    const follow = easeInOut(ramp(t, 3.2, 5.0));
    const x = lerp(CENTRE.assembled, CENTRE.exploded, open) * STORY;
    return {
      // The centre lies on the pump's axis, turned by YAW.
      target: new THREE.Vector3(
        x * Math.cos(YAW),
        lerp(lerp(140, 112, follow), 146, open) * STORY,
        -x * Math.sin(YAW)
      ),
      distance: lerp(430, 500, open),
    };
  };

  return {
    object,
    update,
    view,
    end: END,
    camera: {
      target: new THREE.Vector3(0, 52, 0),
      distance: 430,
      elevation: ELEVATION,
      swing: SWING,
      period: PERIOD,
      at: storyAt,
      // Landing loop: a higher, isometric-style view; one turn in 24 s.
      showcaseElevation: 30 * RAD,
      showcaseDistance: 400,
      showcaseSpin: -2.7,
      spinPeriod: 24,
    },
    dispose() {
      textures.forEach(({ texture }) => texture.dispose());
      extras.forEach((geometry) => geometry.dispose());
      Object.values(geometries).forEach((geometry) => geometry.dispose());
      [scanEdge, linework, centreline, leaders, ...dims.map((d) => d.pen)].forEach((line) =>
        line.geometry.dispose()
      );
    },
  };
}
