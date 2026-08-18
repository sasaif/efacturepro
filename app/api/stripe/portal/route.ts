import { NextResponse } from "next/server";
import { createPortalSession } from "@/lib/stripe";
import { getUserProfile } from "@/lib/supabase/server";

export async function POST() {
  const profile = await getUserProfile();
  if (!profile?.stripe_customer_id) {
    return NextResponse.json({ error: "Aucun client Stripe associé." }, { status: 400 });
  }

  try {
    const session = await createPortalSession(profile.stripe_customer_id);
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Portail indisponible" },
      { status: 500 }
    );
  }
}
