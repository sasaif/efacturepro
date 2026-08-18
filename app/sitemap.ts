import type { MetadataRoute } from "next";
import { SITE } from "@/lib/seo";
import { ARTICLES } from "@/lib/blog/articles";

const PUBLIC_PATHS = [
  "/",
  "/pricing",
  "/generateur",
  "/validateur",
  "/convertisseur",
  "/comparateur-pa",
  "/simulateur",
  "/blog",
  "/mentions-legales",
  "/cgu",
  "/confidentialite",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = PUBLIC_PATHS.map((path) => ({
    url: `${SITE.url}${path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : path.startsWith("/generateur") ? 0.9 : 0.7,
  }));

  const posts: MetadataRoute.Sitemap = ARTICLES.map((article) => ({
    url: `${SITE.url}/blog/${article.slug}`,
    lastModified: new Date(article.date),
    changeFrequency: "monthly",
    priority: 0.6,
  }));

  return [...pages, ...posts];
}
