import { NextResponse } from "next/server";
import { requirePremium } from "@/lib/gating";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;
  const { id } = await params;
  const kind = new URL(request.url).searchParams.get("kind") === "xml" ? "xml" : "pdf";

  const admin = createAdminClient();
  const { data: invoice } = await admin
    .from("invoices")
    .select("pdf_path, xml_path, invoice_number, payload")
    .eq("id", id)
    .eq("user_id", gate.profile.id)
    .maybeSingle();

  if (!invoice) {
    return NextResponse.json({ error: "Facture introuvable." }, { status: 404 });
  }

  const path = kind === "xml" ? invoice.xml_path : invoice.pdf_path;
  if (path) {
    const { data, error } = await admin.storage.from("invoices").download(path);
    if (!error && data) {
      const bytes = await data.arrayBuffer();
      return new NextResponse(bytes, {
        headers: {
          "Content-Type": kind === "xml" ? "application/xml" : "application/pdf",
          "Content-Disposition": `attachment; filename="${invoice.invoice_number}.${kind}"`,
        },
      });
    }
  }

  if (kind === "xml" && invoice.payload) {
    const { invoiceToCiiXml } = await import("@/lib/facturx/xml");
    const xml = invoiceToCiiXml(invoice.payload);
    return new NextResponse(xml, {
      headers: {
        "Content-Type": "application/xml",
        "Content-Disposition": `attachment; filename="${invoice.invoice_number}.xml"`,
      },
    });
  }

  return NextResponse.json({ error: "Fichier indisponible." }, { status: 404 });
}
