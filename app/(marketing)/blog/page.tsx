import type { Metadata } from "next";
import Link from "next/link";
import { ARTICLES } from "@/lib/blog/articles";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Guide facturation électronique",
  description:
    "Articles clairs sur la réforme 2026/2027, Factur-X, EN 16931 et les Plateformes Agréées.",
  path: "/blog",
});

export default function BlogIndexPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
      <p className="text-sm font-medium text-primary">Guide</p>
      <h1 className="mt-2 text-3xl sm:text-5xl">Comprendre la réforme, simplement.</h1>
      <p className="mt-4 text-muted-foreground leading-7">
        Des articles courts pour TPE, PME et indépendants. Simulation indicative — pas un conseil juridique.
      </p>
      <ul className="mt-12 space-y-5">
        {ARTICLES.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/blog/${article.slug}`}
              className="lift block rounded-2xl border bg-white p-6 shadow-card"
            >
              <p className="text-xs text-muted-foreground">
                {article.date} · {article.readMinutes} min
              </p>
              <h2 className="mt-2 text-xl">{article.title}</h2>
              <p className="mt-2 text-sm leading-7 text-muted-foreground">{article.description}</p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
