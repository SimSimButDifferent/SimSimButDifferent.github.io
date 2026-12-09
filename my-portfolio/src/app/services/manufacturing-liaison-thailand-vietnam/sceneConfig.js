// One beat per pane, in seconds on the manufacturing liaison scene timeline
// (see src/scenes/manufacturing-liaison.js):
//   01 intro              showcase: the globe rocks, pulses run along the
//                         arcs, the inspection report stands beside it
//   02 How it works       0 -> 6.8     Rev A out, Q1 back, Rev B out
//   03 What is delivered  6.8 -> 12.5  sample checked, report, Vietnam lit
export const beats = [
  { start: 12.5, end: 12.5, showcase: true },
  { start: 0, end: 6.8 },
  { start: 6.8, end: 12.5 },
];

export const stills = [
  {
    src: "/images/scenes/manufacturing-liaison-01.webp",
    alt: "Globe with a route from the UK to Thailand and Vietnam, beside a sample inspection report",
  },
  {
    src: "/images/scenes/manufacturing-liaison-02.webp",
    alt: "Revised drawing, Rev B with a revision cloud, arriving at the factory in Thailand",
  },
  {
    src: "/images/scenes/manufacturing-liaison-03.webp",
    alt: "Turned sample, machined silver with black edge lines and three checks, beside the inspection report, route lit to Thailand and Vietnam",
  },
];

export const label =
  "Animated globe showing manufacturing liaison: a drawing sent from the UK to a factory in Thailand, a query returned, the drawing revised and sent again, then a sample checked and an inspection report delivered";
