import { NextResponse } from "next/server";
import { embedFacturx } from "@/lib/facturx/server";
import { embedXmlFallback } from "@/lib/facturx/pdf";
import { getUserProfile } from "@/lib/supabase/server";
import { parseUsageCookie } from "@/lib/usage";
import { FREE_DAILY_GENERATIONS } from "@/lib/plans";
import { assertProfileAllowed } from "@/lib/gating";
import { anonymousEntitlements } from "@/lib/auth";
import type { FacturxProfile } from "@/types";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const profile = await getUserProfile();
  const premium = profile?.entitlements.isPremium ?? false;

  if (!premium) {
    const usage = parseUsageCookie(request.headers.get("cookie"));
    if (usage.count >= FREE_DAILY_GENERATIONS) {
      return NextResponse.json(
        { error: "Quota quotidien atteint. Passez Premium pour continuer." },
        { status: 429 }
      );
    }
  }

  const form = await request.formData();
  const xml = String(form.get("xml") || "");
  const level = String(form.get("profile") || "basic") as FacturxProfile;
  const pdfFile = form.get("pdf");

  if (!xml || !(pdfFile instanceof File)) {
    return NextResponse.json({ error: "PDF et XML requis." }, { status: 400 });
  }

  const blocked = assertProfileAllowed(profile?.entitlements ?? anonymousEntitlements(), level);
  if (blocked) return blocked;

  const pdf = new Uint8Array(await pdfFile.arrayBuffer());

  try {
    const bytes = await embedFacturx(pdf, xml, level);
    return new NextResponse(Buffer.from(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": 'attachment; filename="facturx.pdf"',
      },
    });
  } catch (error) {
    console.error("facturx generate", error);
    const fallback = await embedXmlFallback(pdf, xml);
    return new NextResponse(Buffer.from(fallback), {
      headers: {
        "Content-Type": "application/pdf",
        "X-Facturx-Fallback": "1",
      },
    });
  }
}
