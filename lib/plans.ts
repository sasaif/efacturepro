import type { Entitlements, FacturxProfile, SubscriptionStatus } from "@/types";

/** Quota Free : 8 générations / jour (fourchette 5–8). */
export const FREE_DAILY_GENERATIONS = 8;

export const PLANS = {
  free: {
    id: "free",
    name: "Gratuit",
    priceMonthly: 0,
    priceYearly: 0,
    tagline: "Sans compte, prêt en 30 secondes",
    features: [
      "Générateur Factur-X (BASIC + EN 16931)",
      "Validateur XML / PDF",
      "Convertisseur PDF → Factur-X",
      "Simulateur « Suis-je concerné ? »",
      "Comparateur de Plateformes Agréées",
      "Autocomplétion SIREN / SIRET",
      `${FREE_DAILY_GENERATIONS} générations par jour`,
      "Publicités discrètes (AdSense)",
    ],
    missing: [
      "Historique des factures",
      "Profil Extended",
      "Génération en lot",
      "Clients fréquents",
      "Sauvegarde du profil entreprise",
      "Exports multiples (ZIP)",
    ],
  },
  premium: {
    id: "premium",
    name: "Premium",
    priceMonthly: 12,
    priceYearly: 108,
    tagline: "Sans publicité, pour les pros",
    features: [
      "Tout le plan Gratuit, sans publicité",
      "Générations illimitées",
      "Profil Factur-X Extended",
      "Historique cloud des factures",
      "Génération en lot (batch)",
      "Carnet de clients fréquents",
      "Profil entreprise auto-sauvegardé",
      "Export PDF + XML + ZIP",
      "Dashboard et support prioritaire",
    ],
    missing: [],
  },
} as const;

export const FREE_PROFILES: FacturxProfile[] = ["minimum", "basicwl", "basic", "en16931"];
export const PREMIUM_PROFILES: FacturxProfile[] = [...FREE_PROFILES, "extended"];

export function getEntitlements(input: {
  isAuthenticated: boolean;
  status?: SubscriptionStatus | null;
  currentPeriodEnd?: string | null;
}): Entitlements {
  const status = resolveStatus(input.status, input.currentPeriodEnd);
  const isPremium = status === "active";

  return {
    isAuthenticated: input.isAuthenticated,
    isPremium,
    status,
    showAds: !isPremium,
    dailyLimit: isPremium ? null : FREE_DAILY_GENERATIONS,
    allowedProfiles: isPremium ? PREMIUM_PROFILES : FREE_PROFILES,
    canBatch: isPremium,
    canHistory: isPremium,
    canSaveCompany: isPremium,
    canSaveClients: isPremium,
    canMultiExport: isPremium,
  };
}

export function resolveStatus(
  status?: SubscriptionStatus | null,
  currentPeriodEnd?: string | null
): SubscriptionStatus {
  if (!status || status === "free") return "free";
  if (status === "canceled") {
    if (currentPeriodEnd && new Date(currentPeriodEnd).getTime() > Date.now()) {
      return "active";
    }
    return "canceled";
  }
  if (status === "past_due") {
    if (currentPeriodEnd) {
      const grace = new Date(currentPeriodEnd);
      grace.setDate(grace.getDate() + 3);
      if (grace.getTime() > Date.now()) return "active";
    }
    return "past_due";
  }
  if (status === "premium" || status === "active") return "active";
  return "free";
}
