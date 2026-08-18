import type { FacturxProfile } from "@/types";

export const PROFILE_META: Record<
  FacturxProfile,
  {
    label: string;
    short: string;
    description: string;
    premium: boolean;
    guideline: string;
  }
> = {
  minimum: {
    label: "Minimum",
    short: "MINIMUM",
    description: "En-tête uniquement. Suffisant pour un premier envoi structuré.",
    premium: false,
    guideline: "urn:factur-x.eu:1p0:minimum",
  },
  basicwl: {
    label: "Basic WL",
    short: "BASIC WL",
    description: "En-tête enrichi, sans lignes de détail.",
    premium: false,
    guideline: "urn:factur-x.eu:1p0:basicwl",
  },
  basic: {
    label: "Basic",
    short: "BASIC",
    description: "Lignes, TVA et totaux. Idéal pour TPE / freelances.",
    premium: false,
    guideline: "urn:cen.eu:en16931:2017#compliant#urn:factur-x.eu:1p0:basic",
  },
  en16931: {
    label: "EN 16931",
    short: "EN 16931",
    description: "Profil européen de référence, exigé par la plupart des PA.",
    premium: false,
    guideline: "urn:cen.eu:en16931:2017",
  },
  extended: {
    label: "Extended",
    short: "EXTENDED",
    description: "Extensions sectorielles et champs avancés.",
    premium: true,
    guideline: "urn:cen.eu:en16931:2017#conformant#urn:factur-x.eu:1p0:extended",
  },
};

export function isPremiumProfile(profile: FacturxProfile) {
  return PROFILE_META[profile].premium;
}
