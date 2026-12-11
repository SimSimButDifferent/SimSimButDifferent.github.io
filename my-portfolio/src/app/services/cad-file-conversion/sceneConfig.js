// One beat per pane, in seconds on the CAD file conversion scene timeline
// (see src/scenes/cad-file-conversion.js):
//   01 intro              showcase: the finished chassis turns beside its note
//   02 How it works       2.4 -> 6.8   STEP gate; one face missing, outlined
//   03 What is delivered  6.8 -> 12.5  face patched; return lip and sides
//                                      unfold; DXF gate; flat pattern, laser
//                                      trace, conversion note
// 01 is a separate animation (no gates or labels). Moving between 01 and 02
// is a quick fade cut: 02 fades in on the .SLDPRT chassis just before the
// STEP gate arrives, then plays.
export const beats = [
  { start: 12.5, end: 12.5, showcase: true },
  { start: 2.4, end: 6.8 },
  { start: 6.8, end: 12.5 },
];

export const stills = [
  {
    src: "/images/scenes/cad-file-conversion-chassis-01.webp",
    alt: "Five-bend sheet-metal chassis in silver with black edge lines, showing its connector cut-out and vent slots, beside its conversion note: missing face patched, units in millimetres",
  },
  {
    src: "/images/scenes/cad-file-conversion-chassis-02.webp",
    alt: "The chassis as a .STEP file with its vented back flange missing, the gap outlined in dashed cyan",
  },
  {
    src: "/images/scenes/cad-file-conversion-chassis-03.webp",
    alt: "The chassis unfolded to a cross-shaped .DXF flat pattern with five bend lines, the connector cut-out, vent slots and fixing holes, beside the conversion note",
  },
];

export const label =
  "Animated conversion of a five-bend sheet-metal chassis: the finished chassis turning beside its conversion note, then the SolidWorks part passing a STEP gate and losing one face, then the face patched and the part unfolded, return lip first, to a DXF flat pattern traced by a laser point";
