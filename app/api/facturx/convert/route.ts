import { NextResponse } from "next/server";
import { invoiceToCiiXml } from "@/lib/facturx/xml";
import { embedFacturx } from "@/lib/facturx/server";
import { embedXmlFallback } from "@/lib/facturx/pdf";
import { getUserProfile } from "@/lib/supabase/server";
import { parseUsageCookie } from "@/lib/usage";
import { FREE_DAILY_GENERATIONS } from "@/lib/plans";
import { assertProfileAllowed } from "@/lib/gating";
import { anonymousEntitlements } from "@/lib/auth";
import type { InvoiceData } from "@/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();
  if (!entitlements.isPremium) {
    const usage = parseUsageCookie(request.headers.get("cookie"));
    if (usage.count >= FREE_DAILY_GENERATIONS) {
      return NextResponse.json({ error: "Quota quotidien atteint." }, { status: 429 });
    }
  }

  const form = await request.formData();
  const pdfFile = form.get("pdf");
  const invoiceRaw = form.get("invoice");

  if (!(pdfFile instanceof File) || typeof invoiceRaw !== "string") {
    return NextResponse.json({ error: "PDF source et données facture requis." }, { status: 400 });
  }

  const invoice = JSON.parse(invoiceRaw) as InvoiceData;
  const blocked = assertProfileAllowed(entitlements, invoice.profile);
  if (blocked) return blocked;
  const xml = invoiceToCiiXml(invoice);
  const pdf = new Uint8Array(await pdfFile.arrayBuffer());

  try {
    const bytes = await embedFacturx(pdf, xml, invoice.profile);
    return new NextResponse(Buffer.from(bytes), {
      headers: { "Content-Type": "application/pdf" },
    });
  } catch {
    const fallback = await embedXmlFallback(pdf, xml);
    return new NextResponse(Buffer.from(fallback), {
      headers: { "Content-Type": "application/pdf", "X-Facturx-Fallback": "1" },
    });
  }
}
