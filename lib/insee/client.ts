import { isValidSiren, isValidSiret, onlyDigits, vatFromSiren } from "@/lib/utils";
import { cacheGet, cacheSet } from "@/lib/insee/cache";
import { legalFormLabel } from "@/lib/insee/legal-forms";
import { nafLabel } from "@/lib/insee/naf";
import { workforceLabel } from "@/lib/insee/workforce";
import type { SirenError, SirenResult, SirenSearchResponse } from "@/types";

const PUBLIC_SEARCH = "https://recherche-entreprises.api.gouv.fr/search";

interface RechercheEntreprise {
  siren?: string;
  nom_complet?: string;
  nom_raison_sociale?: string;
  sigle?: string;
  activite_principale?: string;
  nature_juridique?: string;
  tranche_effectif_salarie?: string;
  etat_administratif?: string;
  date_creation?: string;
  date_fermeture?: string;
  tva?: string[];
  siege?: {
    siret?: string;
    adresse?: string;
    geo_adresse?: string;
    commune?: string;
    code_postal?: string;
    libelle_commune?: string;
    numero_voie?: string;
    type_voie?: string;
    libelle_voie?: string;
    complement_adresse?: string;
    etat_administratif?: string;
    activite_principale?: string;
    date_fermeture?: string;
  };
}

function mapResult(item: RechercheEntreprise): SirenResult {
  const siege = item.siege ?? {};
  const line1 = [siege.numero_voie, siege.type_voie, siege.libelle_voie].filter(Boolean).join(" ").trim();
  const siren = onlyDigits(item.siren ?? "");
  const naf = item.activite_principale || siege.activite_principale;
  const legalCode = item.nature_juridique;
  const unitClosed = (item.etat_administratif ?? "A") !== "A";
  const siteClosed = (siege.etat_administratif ?? "A") !== "A";

  return {
    siren,
    siret: onlyDigits(siege.siret ?? ""),
    name: item.nom_complet || item.nom_raison_sociale || "Entreprise",
    tradeName: item.sigle,
    vatNumber: item.tva?.[0] || (siren.length === 9 ? vatFromSiren(siren) : ""),
    naf,
    nafLabel: nafLabel(naf),
    address: {
      line1: line1 || siege.geo_adresse || siege.adresse || "",
      line2: siege.complement_adresse,
      postalCode: siege.code_postal || "",
      city: siege.libelle_commune || siege.commune || "",
      country: "FR",
    },
    isActive: !unitClosed && !siteClosed,
    legalFormCode: legalCode,
    legalForm: legalFormLabel(legalCode),
    workforce: workforceLabel(item.tranche_effectif_salarie),
    createdAt: item.date_creation,
    closedAt: item.date_fermeture || siege.date_fermeture,
    source: "recherche-entreprises",
  };
}

async function fetchSearch(query: string): Promise<SirenResult[]> {
  const url = new URL(PUBLIC_SEARCH);
  url.searchParams.set("q", query);
  url.searchParams.set("per_page", "8");
  url.searchParams.set("page", "1");

  const res = await fetch(url.toString(), {
    headers: {
      Accept: "application/json",
      "User-Agent": "eFacturePro/1.0 (https://e-facturepro.com)",
    },
    next: { revalidate: 600 },
  });

  if (!res.ok) {
    throw new Error(`API Sirene indisponible (${res.status})`);
  }

  const json = (await res.json()) as { results?: RechercheEntreprise[] };
  return (json.results ?? []).map(mapResult);
}

function validateIdentifier(raw: string): SirenError | null {
  const compact = raw.replace(/\s/g, "");
  if (!/^\d+$/.test(compact)) return null;
  if (compact.length === 9 && !isValidSiren(compact)) {
    return { code: "INVALID_SIREN", message: "SIREN invalide (contrôle de clé Luhn)." };
  }
  if (compact.length === 14 && !isValidSiret(compact)) {
    return { code: "INVALID_SIRET", message: "SIRET invalide (contrôle de clé Luhn)." };
  }
  if (compact.length >= 9 && compact.length !== 9 && compact.length !== 14) {
    return {
      code: compact.length < 14 ? "INVALID_SIRET" : "INVALID_SIREN",
      message: "Saisissez un SIREN (9 chiffres) ou un SIRET (14 chiffres).",
    };
  }
  return null;
}

export async function searchSirene(query: string): Promise<SirenSearchResponse> {
  const q = query.trim();
  if (q.length < 3) return { results: [] };

  const cacheKey = `sirene:${q.toLowerCase()}`;
  const cached = cacheGet<SirenSearchResponse>(cacheKey);
  if (cached) return cached;

  const formatError = validateIdentifier(q);
  if (formatError && (formatError.code === "INVALID_SIREN" || formatError.code === "INVALID_SIRET")) {
    const payload = { results: [] as SirenResult[], error: formatError };
    cacheSet(cacheKey, payload, 60_000);
    return payload;
  }

  try {
    const digits = onlyDigits(q);
    const lookup = digits.length === 9 || digits.length === 14 ? digits : q;
    let results = await fetchSearch(lookup);

    if (digits.length === 9 || digits.length === 14) {
      const insee = await lookupInseeOfficial(digits);
      if (insee) {
        results = [
          insee,
          ...results.filter((r) => r.siren !== insee.siren || r.siret !== insee.siret),
        ];
      }
    }

    if (results.length === 0) {
      const payload = {
        results: [],
        error: { code: "NOT_FOUND" as const, message: "Aucune entreprise correspondante dans la base Sirene." },
      };
      cacheSet(cacheKey, payload, 120_000);
      return payload;
    }

    const closed = results.length === 1 && !results[0].isActive;
    const payload: SirenSearchResponse = {
      results,
      warning: closed
        ? {
            code: "CLOSED",
            message: `${results[0].name} est radiée ou fermée${results[0].closedAt ? ` depuis le ${results[0].closedAt}` : ""}.`,
          }
        : undefined,
    };
    cacheSet(cacheKey, payload);
    return payload;
  } catch (error) {
    return {
      results: [],
      error: {
        code: "UPSTREAM",
        message: error instanceof Error ? error.message : "L’API Sirene est temporairement indisponible.",
      },
    };
  }
}

async function lookupInseeOfficial(digits: string): Promise<SirenResult | null> {
  const token = process.env.INSEE_API_KEY?.trim();
  if (!token) return null;

  const base = process.env.INSEE_API_BASE || "https://api.insee.fr/entreprises/sirene/V3.11";
  const path = digits.length === 14 ? `/siret/${digits}` : `/siren/${digits}`;

  try {
    const res = await fetch(`${base}${path}`, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      next: { revalidate: 600 },
    });
    if (!res.ok) return null;
    return mapInseeOfficial(await res.json(), digits);
  } catch {
    return null;
  }
}

function mapInseeOfficial(json: unknown, digits: string): SirenResult | null {
  const root = json as {
    uniteLegale?: {
      siren?: string;
      periodesUniteLegale?: Array<{
        denominationUniteLegale?: string;
        nomUniteLegale?: string;
        activitePrincipaleUniteLegale?: string;
        categorieJuridiqueUniteLegale?: string;
        etatAdministratifUniteLegale?: string;
      }>;
    };
    etablissement?: {
      siret?: string;
      siren?: string;
      adresseEtablissement?: {
        numeroVoieEtablissement?: string;
        typeVoieEtablissement?: string;
        libelleVoieEtablissement?: string;
        codePostalEtablissement?: string;
        libelleCommuneEtablissement?: string;
        complementAdresseEtablissement?: string;
      };
      periodesEtablissement?: Array<{
        denominationUsuelleEtablissement?: string;
        etatAdministratifEtablissement?: string;
        activitePrincipaleEtablissement?: string;
      }>;
    };
  };

  const periode = root.uniteLegale?.periodesUniteLegale?.[0];
  const etabPeriode = root.etablissement?.periodesEtablissement?.[0];
  const addr = root.etablissement?.adresseEtablissement;
  const siren = onlyDigits(root.uniteLegale?.siren || root.etablissement?.siren || digits).slice(0, 9);
  if (!siren) return null;

  const naf = periode?.activitePrincipaleUniteLegale || etabPeriode?.activitePrincipaleEtablissement;
  const legalCode = periode?.categorieJuridiqueUniteLegale;
  const closed = periode?.etatAdministratifUniteLegale === "C" || etabPeriode?.etatAdministratifEtablissement === "F";

  return {
    siren,
    siret: onlyDigits(root.etablissement?.siret || ""),
    name:
      periode?.denominationUniteLegale ||
      etabPeriode?.denominationUsuelleEtablissement ||
      periode?.nomUniteLegale ||
      "Entreprise",
    vatNumber: vatFromSiren(siren),
    naf,
    nafLabel: nafLabel(naf),
    address: {
      line1: [addr?.numeroVoieEtablissement, addr?.typeVoieEtablissement, addr?.libelleVoieEtablissement]
        .filter(Boolean)
        .join(" "),
      line2: addr?.complementAdresseEtablissement,
      postalCode: addr?.codePostalEtablissement || "",
      city: addr?.libelleCommuneEtablissement || "",
      country: "FR",
    },
    isActive: !closed,
    legalFormCode: legalCode,
    legalForm: legalFormLabel(legalCode),
    source: "insee",
  };
}
