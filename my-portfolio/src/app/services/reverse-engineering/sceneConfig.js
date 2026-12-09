// One beat per pane, in seconds on the reverse engineering scene timeline
// (see src/scenes/reverse-engineering.js):
//   01 intro              showcase: the finished pump in exploded view
//                                   (seven parts along the shaft) turns
//   02 How it works       2.2 -> 6.8   the slate pump is scanned into a point
//                                      cloud, then the centreline and the
//                                      Ø165, 132 and Ø120 dimensions placed
//   03 What is delivered  6.8 -> 13.5  the model draws on in white line-work,
//                                      takes its metal finish, explodes along the
//                                      shaft, and each part is labelled
// 01 is a separate animation. Moving between 01 and 02 is a quick fade cut:
// 02 fades in on the slate pump just before the scan begins, then plays.
// 03 is 6.7 scene-seconds, so it sets its own pace (see planBeat).
export const beats = [
  { start: 13.5, end: 13.5, showcase: true },
  { start: 2.2, end: 6.8 },
  { start: 6.8, end: 13.5, pace: 6 },
];

export const stills = [
  {
    src: "/images/scenes/reverse-engineering-01.webp",
    alt: "Centrifugal pump in metal greys with black edge lines, in exploded view along its shaft, the impeller's curved vanes facing the casing",
  },
  {
    src: "/images/scenes/reverse-engineering-02.webp",
    alt: "The pump as a cyan point cloud from a scan, measured at Ø165 across the suction flange, 132 from the foot to the shaft centreline and Ø120 across the impeller",
  },
  {
    src: "/images/scenes/reverse-engineering-03.webp",
    alt: "The rebuilt pump model in metal greys with black edge lines, exploded along its shaft and labelled: casing, impeller, impeller nut, mechanical seal, back cover, bolts and shaft",
  },
];

export const label =
  "Animated reverse engineering of a centrifugal pump: the finished model turning in exploded view, then the physical pump scanned into a point cloud, impeller included, and measured, then rebuilt as a parametric model in line-work, finished, and exploded along its shaft into seven labelled parts";
