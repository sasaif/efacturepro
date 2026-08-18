import type { Metadata } from "next";

export const metadata: Metadata = { title: "Politique de confidentialité" };

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-sm leading-7 text-muted-foreground">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Politique de confidentialité
      </h1>
      <p className="mt-6">
        Responsable de traitement : Hibat Allah Marwen, Viroflay, France —{" "}
        <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
          unc.saif@gmail.com
        </a>
        .
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Données collectées</h2>
      <p className="mt-2">
        En version gratuite, la génération XML/PDF se fait autant que possible dans votre
        navigateur. Les appels SIREN, la génération PDF/A-3 et la validation transitent de
        façon transitoire par nos serveurs. Ces fichiers Free ne sont pas archivés.
      </p>
      <p className="mt-2">
        En Premium, le compte (e-mail), le profil entreprise, les clients fréquents et
        l’historique des factures sont stockés chez Supabase. Les paiements sont traités
        par Stripe : nous ne conservons pas les numéros de carte.
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Finalités</h2>
      <p className="mt-2">
        Fournir le service, sécuriser les comptes, gérer l’abonnement, améliorer l’outil.
        La version gratuite peut afficher des publicités Google AdSense lorsqu’elles sont
        activées.
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Vos droits</h2>
      <p className="mt-2">
        Conformément au RGPD, vous pouvez demander l’accès, la rectification ou la
        suppression de vos données à{" "}
        <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
          unc.saif@gmail.com
        </a>
        .
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Conservation</h2>
      <p className="mt-2">
        Les données de compte Premium sont conservées pendant la durée de l’abonnement,
        puis supprimées ou anonymisées sur demande, sauf obligation légale contraire.
      </p>
    </article>
  );
}
