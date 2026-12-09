// One beat per pane, in seconds on the construction drawings scene timeline
// (see src/scenes/construction-drawings.js):
//   01 intro              showcase: the finished pump turns in front of its
//                                   completed drawing sheet
//   02 How it works       2.2 -> 7.4   the model shrinks to an isometric view;
//                                      sheet border, end view, cutting plane
//                                      A-A, then section A-A, hatched
//   03 What is delivered  7.4 -> 13    dimensions, datums, tolerance frames,
//                                      balloons, bill of materials, title block
// 01 is a separate animation (the sheet dimmed behind the part). Moving
// between 01 and 02 is a quick fade cut: 02 fades in on the pump model just
// before it shrinks onto the sheet, then plays.
export const beats = [
  { start: 13, end: 13, showcase: true },
  { start: 2.2, end: 7.4 },
  { start: 7.4, end: 13 },
];

export const stills = [
  {
    src: "/images/scenes/construction-drawings-01.webp",
    alt: "Centrifugal pump in metal greys with black edge lines, shown as the isometric view on its completed A3 drawing sheet",
  },
  {
    src: "/images/scenes/construction-drawings-02.webp",
    alt: "A3 drawing sheet with the pump's end view, cutting plane A-A, and section A-A beside it with the cut faces hatched, and an isometric view top right",
  },
  {
    src: "/images/scenes/construction-drawings-03.webp",
    alt: "The finished drawing: dimensions 282, 132, 87, Ø165, 180, Ø20 H7 and 4× Ø18 on a 125 PCD, datums A and B, three tolerance frames, balloons 1 to 7, a seven-item bill of materials and a title block citing ISO 2768-m and ISO 8015",
  },
];

export const label =
  "Animated construction drawing of a centrifugal pump: the pump turning in front of its drawing sheet, then an end view and a hatched section A-A in first-angle projection, then dimensions, tolerances, balloons, a bill of materials and a title block";
