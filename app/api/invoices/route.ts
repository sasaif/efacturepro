import { NextResponse } from "next/server";
import { requirePremium } from "@/lib/gating";
import { createAdminClient } from "@/lib/supabase/admin";
import { computeTotals } from "@/lib/facturx/totals";
import type { InvoiceData } from "@/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;

  const form = await request.formData();
  const raw = form.get("invoice");
  const pdfFile = form.get("pdf");
  const xml = String(form.get("xml") || "");

  if (typeof raw !== "string") {
    return NextResponse.json({ error: "Facture manquante." }, { status: 400 });
  }

  const invoice = JSON.parse(raw) as InvoiceData;
  const totals = computeTotals(invoice);
  const stamp = Date.now();
  const pdfPath = `${gate.profile.id}/${invoice.number}-${stamp}.pdf`;
  const xmlPath = `${gate.profile.id}/${invoice.number}-${stamp}.xml`;

  const admin = createAdminClient();

  if (pdfFile instanceof File) {
    const pdf = new Uint8Array(await pdfFile.arrayBuffer());
    await admin.storage.from("invoices").upload(pdfPath, pdf, { contentType: "application/pdf", upsert: true });
  }
  if (xml) {
    await admin.storage
      .from("invoices")
      .upload(xmlPath, new Blob([xml], { type: "application/xml" }), { upsert: true });
  }

  const { data, error } = await admin
    .from("invoices")
    .insert({
      user_id: gate.profile.id,
      invoice_number: invoice.number,
      profile: invoice.profile,
      seller_name: invoice.seller.name,
      buyer_name: invoice.buyer.name,
      grand_total: totals.grandTotal,
      currency: invoice.currency,
      issue_date: invoice.issueDate,
      payload: invoice,
      pdf_path: pdfFile instanceof File ? pdfPath : null,
      xml_path: xml ? xmlPath : null,
    })
    .select("id")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ id: data.id });
}
