// One beat per pane, in seconds on the DFM scene timeline (see
// src/scenes/dfm-consultancy.js):
//   01 intro              showcase: the finished shell turns beside its report
//   02 How it works       0 -> 10.25     assembly comes apart; the top shell is
//                                        opened in section; five issues called out
//   03 What is delivered  10.25 -> 19.5  issues fixed, light grey finish, report
// 01 is a separate animation (no callouts). Moving between 01 and 02 is a
// quick fade cut: 02 fades in on the assembled alarm at 0, then plays.
// The story beats are about 10 scene-seconds each, so each plays over `pace`
// seconds rather than the default 5 (which would run the fixes at double
// speed).
export const beats = [
  { start: 19.5, end: 19.5, showcase: true },
  { start: 0, end: 10.25, pace: 8 },
  { start: 10.25, end: 19.5, pace: 8 },
];

export const stills = [
  {
    src: "/images/scenes/dfm-consultancy-01.webp",
    alt: "Smoke alarm top shell in section, light grey plastic with black edge lines, beside a DFM report listing five fixes",
  },
  {
    src: "/images/scenes/dfm-consultancy-02.webp",
    alt: "Smoke alarm top shell opened in section with wall, draft, corner, rib and boss issues called out",
  },
  {
    src: "/images/scenes/dfm-consultancy-03.webp",
    alt: "Revised smoke alarm top shell in section beside the written DFM report",
  },
];

export const label =
  "Animated DFM review of a smoke alarm: the assembly comes apart, the moulded top shell is opened in section, five moulding issues are called out and fixed, and the report is delivered";
