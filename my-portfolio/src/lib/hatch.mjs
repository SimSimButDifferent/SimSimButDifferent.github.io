// Section hatching for the drawing scenes (construction drawings section A-A).
const RAD = Math.PI / 180;

// Hatch lines at `angle` degrees, `spacing` apart, clipped to the polygons
// with the even-odd rule (so a polygon inside another cuts a hole). Returns
// pairs of [x, y] points.
export function hatchLines(polygons, angle, spacing) {
  const a = angle * RAD;
  const c = Math.cos(a);
  const s = Math.sin(a);
  // Rotate so the hatch runs along u; scan lines are constant v.
  const toUV = ([x, y]) => [x * c + y * s, -x * s + y * c];
  const toXY = ([u, v]) => [u * c - v * s, u * s + v * c];
  const rings = polygons.map((poly) => poly.map(toUV));
  const vs = rings.flat().map((p) => p[1]);
  const lo = Math.ceil(Math.min(...vs) / spacing);
  const hi = Math.floor(Math.max(...vs) / spacing);
  const out = [];
  for (let k = lo; k <= hi; k++) {
    const v = k * spacing + spacing * 0.5;
    const us = [];
    rings.forEach((ring) => {
      ring.forEach((p, i) => {
        const q = ring[(i + 1) % ring.length];
        if ((p[1] <= v) !== (q[1] <= v)) {
          us.push(p[0] + ((v - p[1]) / (q[1] - p[1])) * (q[0] - p[0]));
        }
      });
    });
    us.sort((m, n) => m - n);
    for (let i = 0; i + 1 < us.length; i += 2) {
      if (us[i + 1] - us[i] > 0.05) {
        out.push([toXY([us[i], v]), toXY([us[i + 1], v])]);
      }
    }
  }
  return out;
}
