import type { Metadata } from "next";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const SITE = {
  name: "eFacturePro",
  url: APP_URL,
  locale: "fr_FR",
  description:
    "Générez, validez et convertissez vos factures Factur-X. Gratuit sans inscription. Conforme à la réforme française 2026/2027.",
} as const;

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
  index?: boolean;
}): Metadata {
  const url = `${SITE.url}${input.path}`;
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: url },
    robots: {
      index: input.index ?? true,
      follow: true,
    },
    openGraph: {
      title: `${input.title} · ${SITE.name}`,
      description: input.description,
      url,
      locale: SITE.locale,
      siteName: SITE.name,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${input.title} · ${SITE.name}`,
      description: input.description,
    },
  };
}

export function softwareApplicationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: SITE.name,
    applicationCategory: "BusinessApplication",
    applicationSubCategory: "InvoicingApplication",
    operatingSystem: "Web",
    inLanguage: "fr-FR",
    url: SITE.url,
    description: SITE.description,
    offers: [
      {
        "@type": "Offer",
        name: "Gratuit",
        price: "0",
        priceCurrency: "EUR",
      },
      {
        "@type": "Offer",
        name: "Premium",
        price: "12.00",
        priceCurrency: "EUR",
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: "12.00",
          priceCurrency: "EUR",
          billingDuration: "P1M",
        },
      },
    ],
    featureList: [
      "Générateur Factur-X",
      "Validateur XML / PDF",
      "Convertisseur PDF",
      "Comparateur de Plateformes Agréées",
      "Simulateur d’obligation 2026/2027",
    ],
  };
}

export function faqPageJsonLd(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function articleJsonLd(input: { title: string; description: string; path: string; date: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.title,
    description: input.description,
    datePublished: input.date,
    inLanguage: "fr-FR",
    mainEntityOfPage: `${SITE.url}${input.path}`,
    publisher: {
      "@type": "Organization",
      name: SITE.name,
      url: SITE.url,
    },
  };
}
