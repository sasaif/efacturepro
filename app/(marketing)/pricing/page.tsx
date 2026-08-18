import type { Metadata } from "next";
import { PricingCards } from "@/components/pricing/PricingCards";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { getUserProfile } from "@/lib/supabase/server";
import { pageMetadata } from "@/lib/seo";
import { getMessages } from "@/lib/i18n";

export const metadata: Metadata = pageMetadata({
  title: "Tarifs",
  description:
    "eFacturePro gratuit sans compte (BASIC + EN 16931). Premium 12 € / mois ou 108 € / an : sans publicité, historique, clients, Extended.",
  path: "/pricing",
});

export default async function PricingPage() {
  const t = getMessages();
  const profile = await getUserProfile();

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:py-24">
      <div className="mb-12 text-center">
        <p className="text-sm font-medium text-primary">Tarifs transparents</p>
        <h1 className="mx-auto mt-3 max-w-3xl text-3xl sm:text-5xl">
          Gratuit pour commencer. Premium pour travailler sérieusement.
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-muted-foreground leading-7">
          Pas de carte bancaire pour le plan Free. Pas d’inscription obligatoire. Passez Premium quand vous en avez besoin.
        </p>
      </div>
      <PricingCards
        isAuthenticated={Boolean(profile)}
        isPremium={profile?.entitlements.isPremium}
      />
      <Disclaimer className="mx-auto mt-12 max-w-2xl">{t.disclaimers.pricing}</Disclaimer>
    </div>
  );
}
