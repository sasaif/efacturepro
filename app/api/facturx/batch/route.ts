import { NextResponse } from "next/server";
import { requirePremium } from "@/lib/gating";
import { invoiceToCiiXml } from "@/lib/facturx/xml";
import { buildVisualInvoicePdf, embedXmlFallback } from "@/lib/facturx/pdf";
import { embedFacturx } from "@/lib/facturx/server";
import type { InvoiceData } from "@/types";

export const runtime = "nodejs";

/** Génération en lot — Premium uniquement (gating serveur). */
export async function POST(request: Request) {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;

  const body = (await request.json().catch(() => null)) as { invoices?: InvoiceData[] } | null;
  const invoices = body?.invoices;
  if (!Array.isArray(invoices) || invoices.length === 0) {
    return NextResponse.json({ error: "Tableau de factures requis." }, { status: 400 });
  }
  if (invoices.length > 50) {
    return NextResponse.json({ error: "Maximum 50 factures par lot." }, { status: 400 });
  }

  const files: Array<{ name: string; pdf: Uint8Array; xml: string }> = [];

  for (const invoice of invoices) {
    if (!invoice?.number || !invoice.seller?.name || !invoice.buyer?.name) {
      return NextResponse.json(
        { error: "Chaque facture doit avoir un numéro, un vendeur et un client." },
        { status: 400 }
      );
    }
    const xml = invoiceToCiiXml(invoice);
    const visual = await buildVisualInvoicePdf(invoice);
    let pdf = visual;
    try {
      pdf = await embedFacturx(visual, xml, invoice.profile);
    } catch {
      pdf = await embedXmlFallback(visual, xml);
    }
    files.push({ name: invoice.number, pdf, xml });
  }

  return NextResponse.json({
    count: files.length,
    files: files.map((f) => ({
      name: f.name,
      xml: f.xml,
      pdfBase64: Buffer.from(f.pdf).toString("base64"),
    })),
  });
}
