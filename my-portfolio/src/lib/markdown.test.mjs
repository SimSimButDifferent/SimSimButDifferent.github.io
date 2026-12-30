import { test } from "node:test";
import assert from "node:assert/strict";
import {
  parseFrontmatter,
  parseInline,
  parseMarkdown,
  readingMinutes,
  slugify,
} from "./markdown.mjs";

test("front matter is split from the body", () => {
  const { data, body } = parseFrontmatter(
    '---\ntitle: "A: title"\ndate: 2026-12-14\n---\n\nBody text\n'
  );
  assert.equal(data.title, "A: title");
  assert.equal(data.date, "2026-12-14");
  assert.equal(body.trim(), "Body text");
});

test("a file with no front matter is all body", () => {
  assert.deepEqual(parseFrontmatter("Just text"), { data: {}, body: "Just text" });
});

test("inline bold, code, links and italics", () => {
  const nodes = parseInline("Send **a STEP file** like `X_RevB.step` to [us](/contact), *now*.");
  assert.deepEqual(
    nodes.map((node) => node.type),
    ["text", "strong", "text", "code", "text", "link", "text", "em", "text"]
  );
  assert.equal(nodes[5].href, "/contact");
  assert.equal(nodes[3].value, "X_RevB.step");
});

test("underscores inside words are left alone", () => {
  const nodes = parseInline("BRACKET_001_RevB stays plain");
  assert.equal(nodes.length, 1);
  assert.equal(nodes[0].type, "text");
});

test("headings get stable ids", () => {
  assert.equal(slugify("1. A STEP file for every part"), "1-a-step-file-for-every-part");
  const [heading] = parseMarkdown("### 3. Material and **finish**");
  assert.equal(heading.depth, 3);
  assert.equal(heading.id, "3-material-and-finish");
  assert.equal(heading.text, "3. Material and finish");
});

test("block types: paragraph, list, quote, code, rule", () => {
  const blocks = parseMarkdown(
    [
      "First line",
      "second line.",
      "",
      "- one",
      "- **two**",
      "",
      "> **If you skip it:** trouble.",
      "",
      "```",
      "[ ] item",
      "```",
      "",
      "---",
      "<!-- hidden note -->",
    ].join("\n")
  );
  assert.deepEqual(
    blocks.map((block) => block.type),
    ["paragraph", "list", "blockquote", "code", "rule"]
  );
  assert.equal(blocks[0].children[0].value, "First line second line.");
  assert.equal(blocks[1].items.length, 2);
  assert.equal(blocks[3].value, "[ ] item");
});

test("numbered lists are ordered", () => {
  const [list] = parseMarkdown("1. a\n2. b");
  assert.equal(list.ordered, true);
  assert.equal(list.items.length, 2);
});

test("reading time rounds to whole minutes, minimum one", () => {
  assert.equal(readingMinutes("word ".repeat(10)), 1);
  assert.equal(readingMinutes("word ".repeat(1100)), 5);
});

test("an image on its own line keeps its alt text and caption", () => {
  const blocks = parseMarkdown(
    [
      "- one",
      "",
      '![A box, "stuck" (in a mould)](/images/a.svg "Straight walls drag.")',
      "",
      "- two",
      "",
      "![No caption](/images/b.png)",
    ].join("\n")
  );
  assert.deepEqual(
    blocks.map((block) => block.type),
    ["list", "image", "list", "image"]
  );
  assert.deepEqual(blocks[1], {
    type: "image",
    src: "/images/a.svg",
    alt: 'A box, "stuck" (in a mould)',
    caption: "Straight walls drag.",
  });
  assert.equal(blocks[3].caption, null);
});

test("an image without alt text is an error", () => {
  assert.throws(() => parseMarkdown("![](/images/a.svg)"), /alt text/);
});

test("images do not count towards reading time", () => {
  const alt = "word ".repeat(1100).trim();
  assert.equal(readingMinutes(`Text\n\n![${alt}](/a.svg)`), 1);
});
