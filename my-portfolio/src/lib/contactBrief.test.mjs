import { test } from "node:test";
import assert from "node:assert/strict";
import { END, briefAt } from "./contactBrief.mjs";

test("empty floor at the start", () => {
  const b = briefAt(0);
  assert.ok(b.inputs.every((i) => i.on === 0));
  assert.equal(b.solid, 0);
  assert.equal(b.card, 0);
  assert.equal(b.ticks, 0);
});

test("all three inputs settled during the hold", () => {
  const b = briefAt(1.8);
  b.inputs.forEach((i) => {
    assert.equal(i.on, 1);
    assert.equal(i.drop, 0);
    assert.equal(i.label, 1);
    assert.equal(i.slide, 0);
  });
});

test("inputs arrive in order", () => {
  const b = briefAt(0.5);
  assert.ok(b.inputs[0].on > b.inputs[1].on);
  assert.ok(b.inputs[1].on >= b.inputs[2].on);
});

test("inputs gone and part solid before the card", () => {
  const b = briefAt(4.2);
  assert.ok(b.inputs.every((i) => i.on === 0));
  assert.equal(b.solid, 1);
  assert.equal(b.card, 0);
});

test("ticks count up one every 0.3 s", () => {
  assert.equal(briefAt(4.79).ticks, 0);
  assert.equal(briefAt(4.81).ticks, 1);
  assert.equal(briefAt(5.41).ticks, 3);
  assert.equal(briefAt(6.0).ticks, 4);
});

test("END is fully settled and later t is clamped", () => {
  assert.deepEqual(briefAt(END), briefAt(END + 5));
  const b = briefAt(END);
  assert.equal(b.wire, 1);
  assert.equal(b.solid, 1);
  assert.equal(b.card, 1);
  assert.equal(b.ticks, 4);
  assert.equal(b.outlineLift, 0);
});
