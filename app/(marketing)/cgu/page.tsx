import type { Metadata } from "next";

export const metadata: Metadata = { title: "Conditions générales d’utilisation" };

export default function CguPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-sm leading-7 text-muted-foreground">
      <h1 className="font-display text-3xl font-semibold text-foreground">
        Conditions générales d’utilisation
      </h1>
      <p className="mt-6">
        Les présentes CGU s’appliquent au site eFacturePro, édité par Hibat Allah Marwen
        (Viroflay, France —{" "}
        <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
          unc.saif@gmail.com
        </a>
        ).
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Service</h2>
      <p className="mt-2">
        eFacturePro fournit des outils d’aide à la conformité (génération, validation,
        conversion Factur-X, simulateur, comparateur de PA). L’utilisateur reste seul
        responsable du contenu de ses factures, de ses obligations fiscales et du dépôt
        auprès d’une Plateforme Agréée.
      </p>
      <p className="mt-2">
        Une validation technique réussie n’est pas une garantie d’acceptation par une PA,
        Chorus Pro ou l’administration fiscale. Le service constitue une aide, pas un
        conseil juridique ou comptable.
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Offres</h2>
      <p className="mt-2">
        La version gratuite est utilisable sans compte, avec quota quotidien et éventuelles
        publicités. L’offre Premium nécessite un compte et un abonnement géré par Stripe,
        résiliable via le portail client.
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Compte</h2>
      <p className="mt-2">
        Vous êtes responsable de la confidentialité de vos identifiants. Toute utilisation
        du service implique l’acceptation des présentes CGU.
      </p>
      <h2 className="mt-8 text-lg font-semibold text-foreground">Contact</h2>
      <p className="mt-2">
        Pour toute question :{" "}
        <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
          unc.saif@gmail.com
        </a>
        .
      </p>
    </article>
  );
}
