// One beat per pane, in seconds on the SolidWorks design scene timeline (see
// src/scenes/solidworks-design.js):
//   01 intro              showcase: the family of three dumbbells turns
//   02 How it works       0.3 -> 6.8   Sketch1, Revolve1, Cut-Extrude1 (hex
//                                      flats), Chamfer1, Knurl1; mass 10 kg
//   03 What is delivered  6.8 -> 12.5  the mass drives 10, 15 and 20 kg;
//                                      metal finish
// 01 is a separate animation (no construction lines). Moving between 01 and
// 02 is a quick fade cut: 02 fades in on the empty sketch plane, then plays.
export const beats = [
  { start: 12.5, end: 12.5, showcase: true },
  { start: 0.3, end: 6.8 },
  { start: 6.8, end: 12.5 },
];

export const stills = [
  {
    src: "/images/scenes/solidworks-design-steel-01.webp",
    alt: "Three hex dumbbells in mid-grey steel with black edge lines, the same model at 10, 15 and 20 kg",
  },
  {
    src: "/images/scenes/solidworks-design-steel-02.webp",
    alt: "Hex dumbbell with a knurled handle, labelled 10 kg, beside its feature list: Sketch1, Revolve1, Cut-Extrude1, Chamfer1, Knurl1",
  },
  {
    src: "/images/scenes/solidworks-design-steel-03.webp",
    alt: "Family of three dumbbells rebuilt from one driving value, the mass, each labelled 10, 15 or 20 kg, the heads growing with the mass",
  },
];

export const label =
  "Animated parametric model of a hex dumbbell: the finished family of three turning, then a half profile revolved, cut to hexagonal heads, chamfered and knurled, then one driving value, the mass, rebuilding it at 10, 15 and 20 kg";
