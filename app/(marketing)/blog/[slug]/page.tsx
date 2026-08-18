import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { AdSlot } from "@/components/ads/AdSlot";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { JsonLd } from "@/components/seo/JsonLd";
import { ARTICLES, getArticle } from "@/lib/blog/articles";
import { articleJsonLd, pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";
import { getUserProfile } from "@/lib/supabase/server";

export function generateStaticParams() {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return pageMetadata({
    title: article.title,
    description: article.description,
    path: `/blog/${article.slug}`,
  });
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const t = getMessages();
  const profile = await getUserProfile();
  const showAds = profile?.entitlements.showAds ?? true;

  return (
    <article className="mx-auto max-w-3xl px-4 py-16 sm:py-24">
      <JsonLd
        data={articleJsonLd({
          title: article.title,
          description: article.description,
          path: `/blog/${article.slug}`,
          date: article.date,
        })}
      />
      <p className="text-xs text-muted-foreground">
        {article.date} · {article.readMinutes} min de lecture
      </p>
      <h1 className="mt-3 text-3xl sm:text-5xl">{article.title}</h1>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">{article.description}</p>
      <Disclaimer className="mt-8">{t.disclaimers.short}</Disclaimer>

      {showAds && (
        <div className="my-8">
          <AdSlot placement="article" />
        </div>
      )}

      <div className="mt-10 space-y-6 text-[15px] leading-8 text-slate-700">
        {article.body.map((p) => (
          <p key={p.slice(0, 40)}>{p}</p>
        ))}
      </div>

      {showAds && (
        <div className="mt-12">
          <AdSlot placement="article" />
        </div>
      )}
    </article>
  );
}
