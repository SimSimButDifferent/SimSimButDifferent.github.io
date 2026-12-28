// The About page service carousel. One slide per subject of the service reel
// (src/scenes/about-reel.js), in the same order. Each still is rendered from
// the reel itself (subject at turn 0, no floor, 1280×960 on navy), so it
// hands over to the canvas without a jump.
export const slides = [
  {
    name: "SolidWorks design",
    href: "/services/solidworks-design",
    caption:
      "One parametric dumbbell, rebuilt at 10, 15 and 20 kg from a single driving value: its mass.",
    still: {
      src: "/images/scenes/about-reel-01-steel.webp",
      alt: "Three hex dumbbells in mid-grey steel, the same model at 10, 15 and 20 kg",
    },
  },
  {
    name: "DFM consultancy",
    href: "/services/dfm-consultancy",
    caption:
      "A smoke alarm top shell in section, beside a written report of wall, draft, corner, rib and boss fixes.",
    still: {
      src: "/images/scenes/about-reel-02.webp",
      alt: "Smoke alarm top shell in light grey plastic, in section, beside a DFM report listing wall, draft, corner, rib and boss fixes",
    },
  },
  {
    name: "Construction drawings",
    href: "/services/construction-drawings",
    caption:
      "A centrifugal pump at the corner of its A3 drawing sheet, with a hatched section through the casing.",
    still: {
      src: "/images/scenes/about-reel-03.webp",
      alt: "Centrifugal pump at the top right of its completed A3 drawing sheet: end view, hatched section A-A, bill of materials and title block",
    },
  },
  {
    name: "CAD file conversion",
    href: "/services/cad-file-conversion",
    caption:
      "A five-bend sheet-metal chassis whose STEP lost a face, repaired and unfolded to a DXF flat pattern.",
    still: {
      src: "/images/scenes/about-reel-04-chassis.webp",
      alt: "Five-bend sheet-metal chassis in silver, with a connector cut-out and vent slots, beside its conversion note: missing face patched, units in millimetres",
    },
  },
  {
    name: "Reverse engineering",
    href: "/services/reverse-engineering",
    caption:
      "A centrifugal pump rebuilt from a scan, shown exploded along its shaft into seven parts.",
    still: {
      src: "/images/scenes/about-reel-05.webp",
      alt: "Centrifugal pump in metal greys, in exploded view along its shaft: casing, impeller, nut, mechanical seal, back cover, bolts and shaft",
    },
  },
];
