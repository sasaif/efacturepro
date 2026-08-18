import type { Metadata } from "next";

export const metadata: Metadata = { title: "Mentions légales" };

export default function MentionsPage() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-16 text-sm leading-7 text-muted-foreground">
      <h1 className="font-display text-3xl font-semibold text-foreground">Mentions légales</h1>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Éditeur</h2>
      <p className="mt-2">
        Le site <strong className="text-foreground">eFacturePro</strong> (e-facturepro.com) est édité par :
      </p>
      <p className="mt-2">
        Hibat Allah Marwen
        <br />
        Particulier — Viroflay (78220), France
        <br />
        E-mail :{" "}
        <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
          unc.saif@gmail.com
        </a>
      </p>
      <p className="mt-2">
        Aucun numéro SIRET n’est attribué à ce jour. En cas d’ouverture d’une activité
        (micro-entreprise), ces mentions seront mises à jour.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Directeur de la publication</h2>
      <p className="mt-2">Hibat Allah Marwen</p>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Hébergement</h2>
      <p className="mt-2">
        Application : Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis.
        <br />
        Base de données et stockage : Supabase, Inc.
        <br />
        Paiements : Stripe Payments Europe, Ltd.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Objet du site</h2>
      <p className="mt-2">
        eFacturePro fournit des outils d’aide à la génération et à la validation de factures
        électroniques au format Factur-X. Le service n’est pas une Plateforme Agréée et ne
        transmet pas de factures à l’administration fiscale.
      </p>

      <h2 className="mt-8 text-lg font-semibold text-foreground">Propriété intellectuelle</h2>
      <p className="mt-2">
        Les contenus, marques et logiciels d’eFacturePro sont protégés. Factur-X est une
        spécification de FNFE-MPE.
      </p>
    </article>
  );
}
