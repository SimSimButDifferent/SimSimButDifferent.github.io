// Loads the Insights articles from content/insights/*.md at build time.
// To add an article, drop a new .md file in that folder with front matter:
//   title, description (~150–160 chars, meta), summary (index card, optional),
//   date (YYYY-MM-DD), updated (optional), category.
// Images: save them in public/images/insights/<slug>/ and give each one a line
//   of its own: ![What the image shows](/images/insights/<slug>/file.svg "Caption")
//   Alt text is required, the caption is optional. The build stops if the alt
//   text or the file is missing.
// The file name becomes the URL: content/insights/my-post.md → /insights/my-post

import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { parseFrontmatter, parseMarkdown, readingMinutes } from "./markdown.mjs";

const DIR = path.join(process.cwd(), "content", "insights");

function load(file) {
  const slug = file.replace(/\.md$/, "");
  const { data, body } = parseFrontmatter(
    fs.readFileSync(path.join(DIR, file), "utf8")
  );
  return {
    slug,
    url: `/insights/${slug}`,
    title: data.title ?? slug,
    description: data.description ?? "",
    // Card text on the index; falls back to the meta description.
    summary: data.summary ?? data.description ?? "",
    date: data.date ?? null,
    updated: data.updated ?? data.date ?? null,
    category: data.category ?? "Insights",
    minutes: readingMinutes(body),
    body,
  };
}

// Newest first.
export function getAllPosts() {
  if (!fs.existsSync(DIR)) return [];
  return fs
    .readdirSync(DIR)
    .filter((file) => file.endsWith(".md"))
    .map(load)
    .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export async function getPost(slug) {
  const post = getAllPosts().find((entry) => entry.slug === slug);
  if (!post) return null;
  const blocks = await Promise.all(parseMarkdown(post.body).map(withSize));
  return { ...post, blocks };
}

// next/image needs the width and height, so read them from the file.
async function withSize(block) {
  if (block.type !== "image") return block;
  const file = path.join(process.cwd(), "public", block.src);
  if (!fs.existsSync(file)) throw new Error(`Image not found: ${block.src}`);
  const { width, height } = await sharp(file).metadata();
  return { ...block, width, height };
}

export function formatDate(date) {
  if (!date) return "";
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
