import type { Metadata } from "next";
import { GeneratorClient } from "@/components/facturx/GeneratorClient";
import { ToolShell } from "@/components/layout/ToolShell";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = pageMetadata({
  title: "Générateur Factur-X gratuit",
  description:
    "Créez une facture Factur-X (PDF/A-3 + XML CII) sans compte. Autocomplétion SIREN, profils BASIC et EN 16931. Aucun fichier stocké en version Free.",
  path: "/generateur",
});

export default async function GenerateurPage() {
  const t = getMessages();
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <ToolShell showAds={entitlements.showAds}>
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Générateur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Créer une facture Factur-X</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground leading-7">
          Remplissez le formulaire, complétez vendeur et client via l’API SIREN, puis téléchargez le PDF hybride et le XML CII. Aucune inscription requise.
        </p>
      </div>
      <Disclaimer className="mb-8">{t.disclaimers.generator}</Disclaimer>
      <GeneratorClient
        entitlements={entitlements}
        savedCompany={profile?.company}
        canSave={Boolean(profile && entitlements.canHistory)}
      />
    </ToolShell>
  );
}
