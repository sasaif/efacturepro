import { NextResponse } from "next/server";
import { getUserProfile } from "@/lib/supabase/server";
import { isStripeConfigured } from "@/lib/stripe";
import { syncFromCheckoutSession, syncFromStripeCustomer } from "@/lib/stripe/sync";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Stripe n’est pas configuré." }, { status: 503 });
  }

  const profile = await getUserProfile();
  if (!profile) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { session_id?: string };

  try {
    if (body.session_id) {
      const status = await syncFromCheckoutSession(body.session_id, profile.id);
      return NextResponse.json({ ok: true, status });
    }
    const status = await syncFromStripeCustomer({
      userId: profile.id,
      email: profile.email,
      customerId: profile.stripe_customer_id,
    });
    return NextResponse.json({ ok: true, status });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Synchronisation impossible" },
      { status: 500 }
    );
  }
}
