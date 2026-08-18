import { NextResponse } from "next/server";
import { checkFacturx, extractFacturx } from "@/lib/facturx/server";
import { validateXmlStructure, looksLikePdf } from "@/lib/facturx/validate-basic";
import { getUserProfile } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const form = await request.formData();
  const file = form.get("file");
  const wantSchematron = String(form.get("schematron") || "") === "1";
  const profile = await getUserProfile();
  const schematron = wantSchematron && Boolean(profile?.entitlements.isPremium);

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Fichier manquant." }, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());

  try {
    let xml = "";
    let flavor: string | undefined;
    let level: string | undefined;

    if (looksLikePdf(bytes)) {
      const extracted = await extractFacturx(bytes);
      xml = typeof extracted.xml === "string" ? extracted.xml : new TextDecoder().decode(extracted.xml);
      flavor = extracted.flavor;
      level = extracted.level;
    } else {
      xml = new TextDecoder().decode(bytes);
    }

    try {
      const official = await checkFacturx(xml, schematron);
      return NextResponse.json({
        ...official,
        flavor: official.flavor ?? flavor,
        level: official.level ?? level,
        xml,
      });
    } catch (error) {
      console.error("official check failed", error);
      const basic = validateXmlStructure(xml);
      return NextResponse.json({ ...basic, flavor, level, xml });
    }
  } catch (error) {
    return NextResponse.json(
      {
        valid: false,
        issues: [
          {
            level: "error",
            message: error instanceof Error ? error.message : "Impossible d’analyser ce fichier.",
          },
        ],
      },
      { status: 422 }
    );
  }
}
