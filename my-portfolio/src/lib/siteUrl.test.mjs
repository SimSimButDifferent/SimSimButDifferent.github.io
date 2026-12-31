import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { SITE_URL } from "./siteUrl.mjs";

const ABSOLUTE_URL_FILES = [
  "../app/layout.js",
  "../app/sitemap.js",
  "../app/robots.js",
  "../components/JsonLd.js",
  "./analytics.mjs",
];

test("SITE_URL is the www origin with no trailing slash", () => {
  assert.equal(SITE_URL, "https://www.dreaminreality.co.uk");
});

test("files that emit absolute site URLs import SITE_URL", () => {
  for (const relativePath of ABSOLUTE_URL_FILES) {
    const source = fs.readFileSync(new URL(relativePath, import.meta.url), "utf8");
    assert.match(
      source,
      /SITE_URL/,
      `${relativePath} should use the shared SITE_URL constant`,
    );
    assert.doesNotMatch(
      source,
      /https:\/\/dreaminreality\.co\.uk/,
      `${relativePath} should not hardcode the non-www origin`,
    );
  }
});
