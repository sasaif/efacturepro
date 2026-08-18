import type { Metadata } from "next";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-sm leading-7 text-muted-foreground">
      <h1 className="font-display text-3xl font-semibold text-foreground">Politique de confidentialité</h1>
      <p className="mt-6">
        Les données saisies dans les outils gratuits restent dans votre navigateur autant que possible. Les appels API (SIREN, génération PDF/A-3, validation) transitent de façon transitoire par nos serveurs.
      </p>
      <p className="mt-4">
        En Premium, le profil entreprise et l’historique des factures sont stockés chez Supabase (Union européenne selon configuration). Les paiements sont traités par Stripe : nous ne stockons pas les numéros de carte.
      </p>
      <p className="mt-4">
        La version gratuite peut afficher des publicités Google AdSense. Consultez la politique de Google pour les cookies publicitaires. Vous pouvez exercer vos droits RGPD à l’adresse indiquée dans les mentions légales.
      </p>
    </article>
  );
}
