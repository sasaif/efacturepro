import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import Script from "next/script";
import { Toaster } from "sonner";
import { Analytics } from "@vercel/analytics/next";
import { SITE } from "@/lib/seo";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#312e81",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "eFacturePro — Facturation électronique 2026/2027",
    template: "%s · eFacturePro",
  },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.name }],
  creator: SITE.name,
  keywords: [
    "Factur-X",
    "facture électronique",
    "EN 16931",
    "plateforme agréée",
    "PDP",
    "SIREN",
    "TPE",
    "PME",
    "auto-entrepreneur",
    "réforme 2026",
  ],
  openGraph: {
    title: "eFacturePro — La facturation électronique, enfin simple",
    description: SITE.description,
    locale: SITE.locale,
    type: "website",
    siteName: SITE.name,
  },
  twitter: {
    card: "summary_large_image",
    title: "eFacturePro — Facturation électronique 2026/2027",
    description: SITE.description,
  },
  robots: { index: true, follow: true },
  other: process.env.NEXT_PUBLIC_ADSENSE_CLIENT
    ? { "google-adsense-account": process.env.NEXT_PUBLIC_ADSENSE_CLIENT }
    : {},
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const adsClient = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;

  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        {adsClient ? <meta name="google-adsense-account" content={adsClient} /> : null}
      </head>
      <body className={`${geist.variable} ${geist.className} antialiased`} suppressHydrationWarning>
        {children}
        {adsClient ? (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsClient}`}
            strategy="afterInteractive"
            crossOrigin="anonymous"
          />
        ) : null}
        <Toaster richColors position="top-right" />
        <Analytics />
      </body>
    </html>
  );
}
