import Stripe from "stripe";

let stripe: Stripe | null = null;

export function isStripeConfigured() {
  return Boolean(
    process.env.STRIPE_SECRET_KEY?.startsWith("sk_") &&
      process.env.STRIPE_PRICE_PREMIUM_MONTHLY?.startsWith("price_") &&
      process.env.STRIPE_PRICE_PREMIUM_YEARLY?.startsWith("price_")
  );
}

export function getStripe() {
  if (stripe) return stripe;
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key?.startsWith("sk_")) {
    throw new Error(
      "Stripe n’est pas configuré. Ajoutez STRIPE_SECRET_KEY et les Price IDs dans .env.local (voir README)."
    );
  }
  stripe = new Stripe(key, { typescript: true });
  return stripe;
}

export function getPriceId(interval: "monthly" | "yearly") {
  const id =
    interval === "yearly"
      ? process.env.STRIPE_PRICE_PREMIUM_YEARLY
      : process.env.STRIPE_PRICE_PREMIUM_MONTHLY;
  if (!id) {
    throw new Error(
      interval === "yearly"
        ? "STRIPE_PRICE_PREMIUM_YEARLY manquant."
        : "STRIPE_PRICE_PREMIUM_MONTHLY manquant."
    );
  }
  return id;
}

export async function createCheckoutSession(input: {
  userId: string;
  email?: string | null;
  customerId?: string | null;
  interval: "monthly" | "yearly";
}) {
  const stripeClient = getStripe();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const price = getPriceId(input.interval);

  const session = await stripeClient.checkout.sessions.create({
    mode: "subscription",
    payment_method_types: ["card"],
    line_items: [{ price, quantity: 1 }],
    allow_promotion_codes: true,
    billing_address_collection: "required",
    locale: "fr",
    success_url: `${appUrl}/dashboard/facturation?success=1&session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${appUrl}/pricing?canceled=1`,
    client_reference_id: input.userId,
    metadata: { userId: input.userId, interval: input.interval },
    subscription_data: {
      metadata: { userId: input.userId, interval: input.interval },
    },
    ...(input.customerId
      ? { customer: input.customerId }
      : input.email
        ? { customer_email: input.email }
        : {}),
  });

  return session;
}

export async function createPortalSession(customerId: string) {
  const stripeClient = getStripe();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  return stripeClient.billingPortal.sessions.create({
    customer: customerId,
    return_url: `${appUrl}/dashboard/facturation`,
  });
}

export function periodEndFromSubscription(sub: Stripe.Subscription) {
  const item = sub.items.data[0];
  const end = item?.current_period_end ?? null;
  return end ? new Date(end * 1000).toISOString() : null;
}
