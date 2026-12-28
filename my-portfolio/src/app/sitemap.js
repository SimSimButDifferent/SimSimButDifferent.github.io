import { services } from "@/data/services";
import { getAllPosts } from "@/lib/insights.mjs";

export const dynamic = "force-static";

const BASE_URL = "https://dreaminreality.co.uk";

export default function sitemap() {
  const staticRoutes = ["", "/about", "/contact", "/privacy"];
  const routes = [...staticRoutes, ...services.map(({ slug }) => slug)];

  const pages = [...routes, "/insights"].map((route) => ({
    url: `${BASE_URL}${route}`,
    lastModified: new Date(),
  }));
  const posts = getAllPosts().map((post) => ({
    url: `${BASE_URL}${post.url}`,
    lastModified: new Date(post.updated ?? post.date),
  }));
  return [...pages, ...posts];
}
