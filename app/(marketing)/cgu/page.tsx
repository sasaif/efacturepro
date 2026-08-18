import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conditions générales d’utilisation" };

export default function CguPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-sm leading-7 text-muted-foreground">
      <h1 className="font-display text-3xl font-semibold text-foreground">Conditions générales d’utilisation</h1>
      <p className="mt-6">
        eFacturePro fournit des outils d’aide à la conformité. L’utilisateur reste seul responsable du contenu de ses factures, de ses obligations fiscales et du dépôt auprès d’une Plateforme Agréée.
      </p>
      <p className="mt-4">
        La version gratuite est limitée (quota quotidien, publicités, profils Factur-X de base). L’abonnement Premium est un service récurrent géré par Stripe, résiliable à tout moment via le portail client.
      </p>
      <p className="mt-4">
        Nous ne garantissons pas l’acceptation d’un fichier par une PA, Chorus Pro ou l’administration fiscale. Une validation XSD / Schematron réussie ne constitue pas un conseil juridique.
      </p>
    </article>
  );
}
