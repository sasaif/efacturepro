import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsPage() {
  return (
    <article className="prose prose-slate mx-auto max-w-3xl px-4 py-16">
      <h1 className="font-display text-3xl font-semibold">Mentions légales</h1>
      <p className="mt-6 text-sm leading-7 text-muted-foreground">
        Éditez cette page avec votre raison sociale, SIRET, hébergeur (Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis) et directeur de publication avant mise en production.
      </p>
      <h2 className="mt-8 font-display text-xl font-semibold">Éditeur</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        eFacturePro (e-facturepro.com) — outil SaaS d’aide à la génération et à la validation de factures électroniques au format Factur-X.
      </p>
      <h2 className="mt-8 font-display text-xl font-semibold">Hébergement</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        Application hébergée sur Vercel. Base de données et stockage : Supabase. Paiements : Stripe.
      </p>
      <h2 className="mt-8 font-display text-xl font-semibold">Propriété intellectuelle</h2>
      <p className="mt-2 text-sm leading-7 text-muted-foreground">
        L’ensemble des contenus, marques et logiciels de eFacturePro sont protégés. Factur-X est une spécification de FNFE-MPE.
      </p>
    </article>
  );
}
