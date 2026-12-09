// The 3D model finish shared by every scene: shaded with edges, in metal
// greys (see DESIGN_SYSTEM.md §0, "3D model finish"). Models read as
// engineering parts, as in SolidWorks "shaded with edges": cool greys from
// light to dark by what each part would be made of, near-black lines on the
// sharp edges. Cyan stays reserved for construction geometry.
//
// Takes THREE as an argument so this file does not pull in a second copy.

// Grades, lightest first. Pick by what the part is, not by position, so the
// same kind of part reads the same on every page.
export const METAL = {
  bright: 0xd5d9de, // machined stainless: impellers, turned and ground faces
  silver: 0xc9ced4, // brushed silver: machined bodies and plates
  cast: 0xa9afb7, // cast housings and casings, finished
  satin: 0x9ca2aa, // cast or bead-blasted: covers, secondary castings
  steel: 0x878d95, // seals, bushes, mid-tone hardware
  dark: 0x6b7179, // ground steel: shafts, pins, studs, bolts
  black: 0x4f545b, // black oxide: nuts, small fasteners
  iron: 0x7b8088, // raw cast iron: a physical part before it is modelled
};

export const EDGE_INK = 0x0b0d10;

// Sharp edges: more than this angle (degrees) between faces gets a line.
export const EDGE_ANGLE = 30;

// A face material in the house finish. Low metalness: the stage has no
// environment map, and higher values render near-black. A little emissive of
// the same colour keeps faces turned from the key light from going flat.
// Double-sided, since code-built discs and flanges are often open shells.
// polygonOffset keeps the edge lines clear of the faces.
export function metal(THREE, colour, options = {}) {
  return new THREE.MeshStandardMaterial({
    color: colour,
    roughness: 0.38,
    metalness: 0.3,
    emissive: colour,
    emissiveIntensity: 0.1,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: 1,
    polygonOffsetUnits: 1,
    ...options,
  });
}

// The edge line material to pair with metal().
export function edgeInk(THREE, options = {}) {
  return new THREE.LineBasicMaterial({ color: EDGE_INK, ...options });
}
