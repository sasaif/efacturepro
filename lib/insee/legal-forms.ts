/** Codes nature juridique INSEE (extrait des plus courants). */
const FORMS: Record<string, string> = {
  "1000": "Entrepreneur individuel",
  "5499": "SARL",
  "5410": "SARL à capital variable",
  "5415": "SARL unipersonnelle (EURL)",
  "5442": "SARL d’économie mixte",
  "5710": "SAS",
  "5720": "SASU",
  "5308": "SA à conseil d’administration",
  "5306": "SA à directoire",
  "6540": "SCI",
  "6599": "Autre société civile",
  "9220": "Association déclarée",
  "9300": "Fondation",
  "7112": "Autorité administrative indépendante",
  "7120": "Service déconcentré de l’État",
  "7172": "Service central d’un ministère",
  "7210": "Commune",
  "7220": "Département",
  "7225": "Région",
  "7344": "Établissement public",
  "5202": "Société en nom collectif",
  "5307": "SA à participation ouvrière",
  "5505": "SA d’économie mixte",
  "5785": "SELAS",
  "5800": "Société européenne",
  "6541": "SCI de construction-vente",
};

export function legalFormLabel(code?: string | null) {
  if (!code) return undefined;
  return FORMS[code] ?? `Forme juridique ${code}`;
}
