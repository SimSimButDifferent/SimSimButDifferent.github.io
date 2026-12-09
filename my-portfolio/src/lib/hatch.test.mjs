import { test } from "node:test";
import assert from "node:assert/strict";
import { hatchLines } from "./hatch.mjs";

const square = [[0, 0], [10, 0], [10, 10], [0, 10]];
const length = ([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]);

test("horizontal hatch fills a square edge to edge", () => {
  const lines = hatchLines([square], 0, 2);
  assert.equal(lines.length, 5);
  lines.forEach((line) => assert.ok(Math.abs(length(line) - 10) < 1e-9));
});

test("45° hatch stays inside the square", () => {
  const lines = hatchLines([square], 45, 1.5);
  assert.ok(lines.length > 5);
  lines.flat().forEach(([x, y]) => {
    assert.ok(x > -1e-9 && x < 10 + 1e-9);
    assert.ok(y > -1e-9 && y < 10 + 1e-9);
  });
});

test("an inner polygon cuts a hole (even-odd)", () => {
  const hole = [[4, 0], [6, 0], [6, 10], [4, 10]].map(([x, y]) => [x, y]);
  const lines = hatchLines([square, hole], 0, 2);
  // Each scan line is split in two around the hole: 4 + 4 mm.
  assert.equal(lines.length, 10);
  lines.forEach((line) => assert.ok(Math.abs(length(line) - 4) < 1e-9));
});
