import type { Metadata } from "next";
import { Simulator } from "@/components/simulateur/Simulator";
import { ToolShell } from "@/components/layout/ToolShell";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = pageMetadata({
  title: "Suis-je concerné par la facturation électronique ?",
  description:
    "Simulateur indicatif : dates d’obligation de réception (2026) et d’émission (2026 ou 2027) selon votre taille d’entreprise.",
  path: "/simulateur",
});

export default async function SimulateurPage() {
  const t = getMessages();
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <ToolShell showAds={entitlements.showAds}>
      <div className="mb-8">
        <p className="text-sm font-medium text-primary">Simulateur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Suis-je concerné par la réforme ?</h1>
        <p className="mt-3 text-muted-foreground leading-7">
          Répondez à 4 questions. Nous indiquons vos dates d’obligation de réception, d’émission et d’e-reporting.
        </p>
      </div>
      <Disclaimer className="mb-8" tone="warning">
        {t.disclaimers.simulator}
      </Disclaimer>
      <Simulator />
    </ToolShell>
  );
}
