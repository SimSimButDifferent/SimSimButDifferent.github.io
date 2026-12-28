import test from "node:test";
import assert from "node:assert/strict";
import {
  CONSENT_DAYS,
  DENIED,
  GRANTED,
  analyticsCookieNames,
  cookieDomains,
  parseChoice,
  serialiseChoice,
} from "./consent.mjs";

const DAY = 24 * 60 * 60 * 1000;

test("a stored choice reads back", () => {
  assert.equal(parseChoice(serialiseChoice(GRANTED, 1000), 2000), GRANTED);
  assert.equal(parseChoice(serialiseChoice(DENIED, 1000), 2000), DENIED);
});

test("no choice, a broken one or an old one means ask, never granted", () => {
  for (const raw of [null, undefined, "", "granted", "{", "null", '{"choice":"yes","at":1}', '{"choice":"granted"}']) {
    assert.equal(parseChoice(raw, 2000), null);
  }
  const raw = serialiseChoice(GRANTED, 0);
  assert.equal(parseChoice(raw, CONSENT_DAYS * DAY), GRANTED);
  assert.equal(parseChoice(raw, CONSENT_DAYS * DAY + 1), null);
});

test("only Google Analytics cookies are picked for removal", () => {
  assert.deepEqual(
    analyticsCookieNames("_ga=GA1.1; other=1; _ga_FTY7N2QF09=GS1; _gather=1"),
    ["_ga", "_ga_FTY7N2QF09"]
  );
  assert.deepEqual(analyticsCookieNames(""), []);
});

test("cookies are cleared on the host and its parent domains", () => {
  assert.deepEqual(cookieDomains("www.dreaminreality.co.uk"), [
    "",
    ".www.dreaminreality.co.uk",
    ".dreaminreality.co.uk",
    ".co.uk",
  ]);
});
