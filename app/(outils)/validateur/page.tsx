import type { Metadata } from "next";
import { Validator } from "@/components/facturx/Validator";
import { ToolShell } from "@/components/layout/ToolShell";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = pageMetadata({
  title: "Validateur Factur-X",
  description:
    "Contrôlez un PDF Factur-X ou un XML CII : extraction, profil, validation XSD. Gratuit, sans compte.",
  path: "/validateur",
});

export default async function ValidateurPage() {
  const t = getMessages();
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <ToolShell showAds={entitlements.showAds}>
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Validateur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Contrôler une facture Factur-X</h1>
        <p className="mt-3 text-muted-foreground leading-7">
          Déposez un PDF ou un XML. Nous extrayons le CII, identifions le profil et validons la structure officielle.
        </p>
      </div>
      <Disclaimer className="mb-8">{t.disclaimers.validator}</Disclaimer>
      <Validator entitlements={entitlements} />
    </ToolShell>
  );
}
