import type { Metadata } from "next";
import { ConverterClient } from "@/components/facturx/ConverterClient";
import { ToolShell } from "@/components/layout/ToolShell";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = pageMetadata({
  title: "Convertisseur PDF → Factur-X",
  description:
    "Transformez un PDF de facture en Factur-X hybride (PDF/A-3 + XML CII). Gratuit sans inscription.",
  path: "/convertisseur",
});

export default async function ConvertisseurPage() {
  const t = getMessages();
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <ToolShell showAds={entitlements.showAds}>
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Convertisseur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">PDF classique → Factur-X</h1>
        <p className="mt-3 text-muted-foreground leading-7">
          Importez votre PDF existant, complétez les données structurées, et obtenez un fichier hybride PDF/A-3 + XML.
        </p>
      </div>
      <Disclaimer className="mb-8">{t.disclaimers.generator}</Disclaimer>
      <ConverterClient entitlements={entitlements} />
    </ToolShell>
  );
}
