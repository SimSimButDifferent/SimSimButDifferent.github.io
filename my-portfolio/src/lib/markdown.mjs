// Minimal Markdown parser for the Insights articles.
// Covers what the articles use: front matter, headings, paragraphs,
// bullet / numbered lists, blockquotes, fenced code, rules, images on a line
// of their own (![alt text](/images/... "Optional caption")), and inline
// bold, italic, code and links. Output is a plain tree that
// src/components/Markdown.js turns into styled JSX, so no HTML strings
// are ever injected into the page.

const WORDS_PER_MINUTE = 220;

// "key: value" lines between --- fences at the top of the file.
export function parseFrontmatter(source) {
  const match = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (!match) return { data: {}, body: source };

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon < 1) continue;
    let value = line.slice(colon + 1).trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    data[line.slice(0, colon).trim()] = value;
  }
  return { data, body: source.slice(match[0].length) };
}

export function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[`*_[\]()]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const INLINE =
  /`([^`]+)`|\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)|\*([^*\s][^*]*?)\*/g;

export function parseInline(text) {
  const nodes = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    if (match.index > last) {
      nodes.push({ type: "text", value: text.slice(last, match.index) });
    }
    const [, code, strong, linkText, href, em] = match;
    if (code !== undefined) nodes.push({ type: "code", value: code });
    else if (strong !== undefined)
      nodes.push({ type: "strong", children: parseInline(strong) });
    else if (linkText !== undefined)
      nodes.push({ type: "link", href, children: parseInline(linkText) });
    else nodes.push({ type: "em", children: parseInline(em) });
    last = match.index + match[0].length;
  }
  if (last < text.length) nodes.push({ type: "text", value: text.slice(last) });
  return nodes;
}

// Plain text of an inline string, for heading ids and the contents list.
export function inlineText(text) {
  const walk = (nodes) =>
    nodes
      .map((node) => (node.children ? walk(node.children) : node.value))
      .join("");
  return walk(parseInline(text));
}

const IMAGE = /^!\[([^\]]*)\]\((\S+?)(?:\s+"(.*)")?\)$/;

const LIST_ITEM = /^(\s*)([-*]|\d+\.)\s+(.*)$/;

export function parseMarkdown(markdown) {
  const lines = markdown.replace(/<!--[\s\S]*?-->/g, "").split(/\r?\n/);
  const blocks = [];
  let paragraph = [];
  let quote = [];
  let list = null;

  const flushParagraph = () => {
    if (paragraph.length) {
      blocks.push({
        type: "paragraph",
        children: parseInline(paragraph.join(" ")),
      });
      paragraph = [];
    }
  };
  const flushQuote = () => {
    if (quote.length) {
      blocks.push({ type: "blockquote", children: parseInline(quote.join(" ")) });
      quote = [];
    }
  };
  const flushList = () => {
    if (list) {
      blocks.push({
        type: "list",
        ordered: list.ordered,
        items: list.items.map((item) => parseInline(item.join(" "))),
      });
      list = null;
    }
  };
  const flushAll = () => {
    flushParagraph();
    flushQuote();
    flushList();
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      flushAll();
      const language = trimmed.slice(3).trim() || null;
      const code = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith("```")) {
        code.push(lines[i]);
        i += 1;
      }
      blocks.push({ type: "code", language, value: code.join("\n") });
      continue;
    }

    if (trimmed === "") {
      flushAll();
      continue;
    }

    const heading = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushAll();
      const text = heading[2];
      blocks.push({
        type: "heading",
        depth: heading[1].length,
        id: slugify(inlineText(text)),
        text: inlineText(text),
        children: parseInline(text),
      });
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(trimmed)) {
      flushAll();
      blocks.push({ type: "rule" });
      continue;
    }

    const image = trimmed.match(IMAGE);
    if (image) {
      flushAll();
      const [, alt, src, caption] = image;
      if (!alt.trim()) throw new Error(`Image needs alt text: ${src}`);
      blocks.push({ type: "image", src, alt, caption: caption ?? null });
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushParagraph();
      flushList();
      quote.push(trimmed.replace(/^>\s?/, ""));
      continue;
    }

    const item = line.match(LIST_ITEM);
    if (item) {
      flushParagraph();
      flushQuote();
      const ordered = /\d/.test(item[2]);
      if (!list || list.ordered !== ordered) {
        flushList();
        list = { ordered, items: [] };
      }
      list.items.push([item[3]]);
      continue;
    }

    // An indented line straight after a list item continues that item.
    if (list && /^\s+/.test(line)) {
      list.items[list.items.length - 1].push(trimmed);
      continue;
    }

    flushQuote();
    flushList();
    paragraph.push(trimmed);
  }
  flushAll();
  return blocks;
}

export function readingMinutes(markdown) {
  const words = markdown
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/^\s*!\[.*\)\s*$/gm, "")
    .split(/\s+/)
    .filter(Boolean).length;
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}
