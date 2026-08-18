import { NextResponse } from "next/server";
import { createCheckoutSession, isStripeConfigured } from "@/lib/stripe";
import { getUserProfile } from "@/lib/supabase/server";

export async function POST(request: Request) {
  if (!isStripeConfigured()) {
    return NextResponse.json(
      {
        error:
          "Stripe n’est pas encore branché. Créez un compte test sur dashboard.stripe.com, puis ajoutez STRIPE_SECRET_KEY, STRIPE_PRICE_PREMIUM_MONTHLY et STRIPE_PRICE_PREMIUM_YEARLY dans .env.local.",
      },
      { status: 503 }
    );
  }

  const profile = await getUserProfile();
  if (!profile) {
    return NextResponse.json({ error: "Authentification requise." }, { status: 401 });
  }

  const body = (await request.json().catch(() => ({}))) as { interval?: "monthly" | "yearly" };
  const interval = body.interval === "yearly" ? "yearly" : "monthly";

  try {
    const session = await createCheckoutSession({
      userId: profile.id,
      email: profile.email,
      customerId: profile.stripe_customer_id,
      interval,
    });
    return NextResponse.json({ url: session.url });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Checkout indisponible" },
      { status: 500 }
    );
  }
}
