// Timing for the contact page scene (src/scenes/contact.js): the three things
// the page asks for (a sketch, a sample, an existing model) arrive on the
// floor, meet in the middle as one shaded part, and a card lists what the
// client gets back. Played once on load, then held at END. Pure functions,
// tested with `node --test`.
//
//   t (s)     What happens
//   0.0       Empty floor
//   0.2-1.4   Inputs arrive 0.3 s apart: fade in and drop onto the floor;
//             each label follows 0.1 s after its input lands
//   1.6-2.0   Hold
//   2.0-3.0   Labels go; inputs slide to the centre and fade; the sketch's
//             outline lifts off the paper as a cyan line
//   2.6-3.4   Centre wireframe draws in
//   3.4-4.2   Shaded faces fade in; wireframe cyan -> edge ink
//   4.2-4.8   Card slides in from the right
//   4.8-6.0   Four rows tick, one every 0.3 s
//   6.4       END: settled

export const END = 6.4;

const ARRIVE = 0.2; // first input starts
const STAGGER = 0.3;
const LAND = 0.6; // seconds for one input to fade in and drop
const LABEL_LAG = 0.1;
const LABEL_IN = 0.25;
const GATHER = [2.0, 3.0];
const WIRE = [2.6, 3.4];
const SOLID = [3.4, 4.2];
const CARD = [4.2, 4.8];
const TICK_START = 4.8;
const TICK_EVERY = 0.3;
const ROWS = 4;

const clamp01 = (x) => Math.min(Math.max(x, 0), 1);
const ramp = (t, a, b) => clamp01((t - a) / (b - a));
export const easeOut = (x) => 1 - Math.pow(1 - x, 3);
const smooth = (x) => x * x * (3 - 2 * x);

export function briefAt(time) {
  const t = Math.min(Math.max(time, 0), END);
  const gather = smooth(ramp(t, ...GATHER));

  const inputs = [0, 1, 2].map((i) => {
    const start = ARRIVE + i * STAGGER;
    const arrived = easeOut(ramp(t, start, start + LAND));
    const labelStart = start + LAND + LABEL_LAG;
    const label =
      ramp(t, labelStart, labelStart + LABEL_IN) *
      (1 - ramp(t, GATHER[0], GATHER[0] + 0.3));
    return {
      on: arrived * (1 - gather),
      drop: 1 - arrived,
      slide: gather,
      label,
    };
  });

  const wire = smooth(ramp(t, ...WIRE));
  // The outline rises with the gather, then hands over to the wireframe.
  const outlineLift = t < GATHER[0] ? 0 : gather * (1 - ramp(t, WIRE[1] - 0.3, WIRE[1]));

  const ticks = Math.min(
    ROWS,
    Math.max(0, Math.floor((t - TICK_START) / TICK_EVERY) + 1),
  );

  return {
    inputs,
    outlineLift,
    wire,
    solid: smooth(ramp(t, ...SOLID)),
    card: easeOut(ramp(t, ...CARD)),
    ticks: t < TICK_START ? 0 : ticks,
  };
}
