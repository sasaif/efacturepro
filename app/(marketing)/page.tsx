import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  FileCheck2,
  FileSearch,
  Layers3,
  RefreshCcw,
  Scale,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { JsonLd } from "@/components/seo/JsonLd";
import { faqPageJsonLd, softwareApplicationJsonLd } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

const TOOLS = [
  {
    href: "/generateur",
    icon: FileCheck2,
    title: "Générateur Factur-X",
    text: "Créez une facture PDF/A-3 + XML CII en quelques minutes, sans compte.",
  },
  {
    href: "/validateur",
    icon: FileSearch,
    title: "Validateur",
    text: "Contrôlez un PDF ou un XML : profil, structure et règles EN 16931.",
  },
  {
    href: "/convertisseur",
    icon: RefreshCcw,
    title: "Convertisseur",
    text: "Transformez un PDF classique en Factur-X hybride prêt pour une PA.",
  },
  {
    href: "/comparateur-pa",
    icon: Layers3,
    title: "Comparateur de PA",
    text: "Comparez les Plateformes Agréées selon votre taille et votre métier.",
  },
  {
    href: "/simulateur",
    icon: Scale,
    title: "Suis-je concerné ?",
    text: "Calculez vos dates d’obligation : réception 2026, émission 2026 ou 2027.",
  },
];

const FAQ = [
  {
    q: "Faut-il créer un compte ?",
    a: "Non. La version gratuite est utilisable immédiatement. Un compte n’est requis que pour Premium (historique, profils avancés, sans publicité).",
  },
  {
    q: "Qu’est-ce que Factur-X ?",
    a: "Factur-X est le format franco-allemand de facture électronique hybride : un PDF lisible par un humain, avec un XML CII embarqué lisible par les logiciels et les Plateformes Agréées.",
  },
  {
    q: "Quand suis-je concerné ?",
    a: "Toutes les entreprises assujetties à la TVA devront recevoir des factures électroniques dès le 1er septembre 2026. L’émission est obligatoire à cette date pour les grandes entreprises et ETI, et au 1er septembre 2027 pour les TPE, PME et micro-entreprises.",
  },
  {
    q: "eFacturePro remplace-t-il une Plateforme Agréée ?",
    a: "Non. Nous vous aidons à produire et contrôler des factures Factur-X conformes. La transmission fiscale se fait via une Plateforme Agréée (PA) que vous choisissez.",
  },
  {
    q: "Les fichiers des utilisateurs gratuits sont-ils stockés ?",
    a: "Non. En version Free, le XML et le PDF sont générés dans votre navigateur. Nous ne conservons pas vos factures. L’historique cloud est réservé à Premium, sur compte authentifié.",
  },
];

export default function HomePage() {
  const t = getMessages();

  return (
    <>
      <JsonLd data={softwareApplicationJsonLd()} />
      <JsonLd data={faqPageJsonLd(FAQ)} />

      <section className="relative overflow-hidden">
        <div className="grid-fade pointer-events-none absolute inset-0" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-16 sm:pb-28 sm:pt-24">
          <Badge variant="premium" className="mb-6">
            {t.home.badge}
          </Badge>
          <h1 className="max-w-3xl text-4xl leading-[1.08] tracking-tight sm:text-5xl md:text-6xl">
            {t.home.title}
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-muted-foreground sm:text-lg">
            {t.home.subtitle}
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg" className="w-full sm:w-auto">
              <Link href="/generateur">
                {t.home.ctaGenerate} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="w-full sm:w-auto">
              <Link href="/simulateur">{t.home.ctaSimulator}</Link>
            </Button>
          </div>
          <div className="mt-10 flex flex-col gap-3 text-sm text-muted-foreground sm:flex-row sm:flex-wrap sm:gap-x-8 sm:gap-y-3">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" /> {t.home.noAccount}
            </span>
            <span className="inline-flex items-center gap-2">
              <BadgeCheck className="h-4 w-4 text-success" /> {t.home.hybrid}
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-primary" /> {t.home.siren}
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-success" /> {t.home.gdpr}
            </span>
          </div>
          <Disclaimer className="mt-10 max-w-2xl">{t.disclaimers.short}</Disclaimer>
        </div>
      </section>

      <section className="border-y bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:py-20 md:grid-cols-3">
          <TimelineCard
            date="1er septembre 2026"
            title="Réception pour tous"
            text="Toutes les entreprises assujetties doivent pouvoir recevoir via une Plateforme Agréée. Émission obligatoire pour GE et ETI."
          />
          <TimelineCard
            date="1er septembre 2027"
            title="Émission TPE / PME"
            text="Micro-entreprises, TPE et PME émettent à leur tour en électronique + e-reporting."
          />
          <TimelineCard
            date="Dès aujourd’hui"
            title="Préparez vos flux"
            text="Produisez des Factur-X propres, choisissez votre PA, et testez vos fichiers avant la date butoir."
          />
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:py-24">
        <div className="mb-12 max-w-2xl">
          <p className="text-sm font-medium text-primary">Boîte à outils</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">Cinq outils, zéro friction.</h2>
          <p className="mt-4 text-muted-foreground leading-7">
            Utilisez-les séparément ou ensemble. La version gratuite est complète. Premium retire les publicités et débloque les profils avancés.
          </p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {TOOLS.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="lift group rounded-2xl border border-border bg-white p-7 shadow-card"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-primary">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg">{tool.title}</h3>
                <p className="mt-2 text-sm leading-7 text-muted-foreground">{tool.text}</p>
                <p className="mt-5 text-sm font-medium text-primary">Ouvrir →</p>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="bg-slate-950 text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:py-24 md:grid-cols-2">
          <div>
            <p className="text-sm font-medium text-indigo-300">Gratuit vs Premium</p>
            <h2 className="mt-3 text-3xl sm:text-4xl">Un freemium limpide.</h2>
            <p className="mt-4 text-indigo-100/80 leading-7">
              Travaillez tout de suite, sans formulaire. EN 16931 est inclus en Free. Créez un compte pour l’historique, le batch, les clients fréquents et le profil Extended.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/generateur">Essayer gratuitement</Link>
              </Button>
              <Button asChild variant="secondary">
                <Link href="/pricing">Voir les tarifs</Link>
              </Button>
            </div>
          </div>
          <div className="grid gap-4">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-6">
              <p className="text-sm font-medium text-indigo-200">Free · sans compte</p>
              <p className="mt-2 text-sm leading-6 text-indigo-100/80">
                Générateur, validateur, convertisseur, simulateur, comparateur. 5 générations / jour. Publicités AdSense. Aucun fichier stocké.
              </p>
            </div>
            <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-6">
              <p className="text-sm font-medium text-emerald-200">Premium · 12 € / mois ou 108 € / an</p>
              <p className="mt-2 text-sm leading-6 text-indigo-100/80">
                Sans publicité, illimité, historique, batch, clients fréquents, Extended, export ZIP, support prioritaire.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-20 sm:py-24">
        <h2 className="text-3xl sm:text-4xl">Questions fréquentes</h2>
        <Accordion type="single" collapsible className="mt-8">
          {FAQ.map((item, i) => (
            <AccordionItem key={item.q} value={`q-${i}`}>
              <AccordionTrigger>{item.q}</AccordionTrigger>
              <AccordionContent>{item.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </section>
    </>
  );
}

function TimelineCard({ date, title, text }: { date: string; title: string; text: string }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wider text-primary">{date}</p>
      <h3 className="mt-3 text-lg">{title}</h3>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">{text}</p>
    </div>
  );
}
