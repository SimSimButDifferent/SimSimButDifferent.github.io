import { services } from "@/data/services";
import { getAllPosts } from "@/lib/insights.mjs";
import { SITE_URL } from "@/lib/siteUrl.mjs";

export const dynamic = "force-static";

export default function sitemap() {
  const staticRoutes = ["", "/about", "/contact", "/privacy"];
  const routes = [...staticRoutes, ...services.map(({ slug }) => slug)];

  const pages = [...routes, "/insights"].map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
  }));
  const posts = getAllPosts().map((post) => ({
    url: `${SITE_URL}${post.url}`,
    lastModified: new Date(post.updated ?? post.date),
  }));
  return [...pages, ...posts];
}
