import type { ValidationIssue, ValidationResult } from "@/types";

export async function embedFacturx(pdf: Uint8Array, xml: string, level?: string) {
  const { generate } = await import("@stafyniaksacha/facturx");
  return generate({
    pdf: Buffer.from(pdf),
    xml,
    flavor: "facturx",
    level,
    language: "fr-FR",
    meta: {
      author: "eFacturePro",
      title: "Facture Factur-X",
      subject: "Facture électronique",
      keywords: ["facture", "factur-x", "en16931"],
      date: new Date(),
    },
  });
}

export async function extractFacturx(pdf: Uint8Array) {
  const { extract } = await import("@stafyniaksacha/facturx");
  return extract({ pdf: Buffer.from(pdf) });
}

export async function checkFacturx(xml: string, schematron = false): Promise<ValidationResult> {
  const { check } = await import("@stafyniaksacha/facturx");
  const result = await check({ xml, schematron, flavor: "facturx" });

  const xsdIssues: ValidationIssue[] = (result.errors ?? []).map((err: unknown) => {
    if (typeof err === "string") return { level: "error" as const, message: err };
    const e = err as { message?: string; code?: string; path?: string; level?: string };
    return {
      level: e.level === "warning" ? "warning" : "error",
      code: e.code,
      message: e.message || "Erreur de validation",
      path: e.path,
    };
  });

  const schematronIssues: ValidationIssue[] = (result.schematronErrors ?? []).map((err) => ({
    level: err.flag === "warning" ? "warning" : "error",
    code: err.id,
    message: err.message,
    path: err.location,
  }));

  return {
    valid: Boolean(result.valid) && (schematron ? Boolean(result.schematronValid) : true),
    schematronValid: result.schematronValid,
    flavor: result.flavor,
    level: result.level,
    issues: [...xsdIssues, ...schematronIssues],
    xml,
  };
}
