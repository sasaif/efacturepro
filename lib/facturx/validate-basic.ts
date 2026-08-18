import type { ValidationIssue, ValidationResult } from "@/types";

const REQUIRED_TAGS = [
  "CrossIndustryInvoice",
  "ExchangedDocumentContext",
  "ExchangedDocument",
  "SupplyChainTradeTransaction",
  "SellerTradeParty",
  "BuyerTradeParty",
  "InvoiceCurrencyCode",
  "GrandTotalAmount",
];

export function validateXmlStructure(xml: string): ValidationResult {
  const issues: ValidationIssue[] = [];
  const trimmed = xml.trim();

  if (!trimmed) {
    return {
      valid: false,
      issues: [{ level: "error", message: "Le fichier XML est vide." }],
    };
  }

  if (!trimmed.includes("CrossIndustryInvoice") && !trimmed.includes("Invoice")) {
    issues.push({
      level: "error",
      code: "NOT_CII",
      message: "Le document ne semble pas être une facture CII / Factur-X.",
    });
  }

  for (const tag of REQUIRED_TAGS) {
    if (!trimmed.includes(tag)) {
      issues.push({
        level: "error",
        code: `MISSING_${tag}`,
        message: `Balise obligatoire manquante : ${tag}`,
      });
    }
  }

  const guideline = trimmed.match(
    /GuidelineSpecifiedDocumentContextParameter[\s\S]*?<ram:ID>([^<]+)<\/ram:ID>/i
  )?.[1];
  if (!guideline) {
    issues.push({
      level: "warning",
      code: "NO_GUIDELINE",
      message: "Aucun identifiant de profil Factur-X (guideline) détecté.",
    });
  }

  const hasUtf8 = trimmed.startsWith("<?xml");
  if (!hasUtf8) {
    issues.push({
      level: "info",
      message: "Déclaration XML absente en tête de fichier.",
    });
  }

  return {
    valid: issues.filter((i) => i.level === "error").length === 0,
    flavor: trimmed.includes("CrossIndustryInvoice") ? "facturx" : undefined,
    level: guideline,
    issues,
    xml: trimmed,
  };
}

export function looksLikePdf(bytes: Uint8Array) {
  return bytes.length > 4 && String.fromCharCode(...bytes.slice(0, 4)) === "%PDF";
}

export function looksLikeXml(text: string) {
  const t = text.trim();
  return t.startsWith("<") && (t.includes("Invoice") || t.includes("rsm:") || t.includes("<?xml"));
}
