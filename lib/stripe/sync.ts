import type Stripe from "stripe";
import { getStripe, periodEndFromSubscription } from "@/lib/stripe";
import { createAdminClient } from "@/lib/supabase/admin";
import type { BillingInterval, SubscriptionStatus } from "@/types";

export function mapStripeStatus(status: Stripe.Subscription.Status): SubscriptionStatus {
  if (status === "active" || status === "trialing") return "active";
  if (status === "past_due") return "past_due";
  if (status === "canceled" || status === "unpaid" || status === "incomplete_expired") return "canceled";
  return "free";
}

export function planFromSubscription(sub: Stripe.Subscription): BillingInterval | null {
  const interval = sub.items.data[0]?.price.recurring?.interval;
  if (interval === "year") return "yearly";
  if (interval === "month") return "monthly";
  return null;
}

export async function applySubscriptionToProfile(sub: Stripe.Subscription, userId?: string | null) {
  const admin = createAdminClient();
  const customerId = typeof sub.customer === "string" ? sub.customer : sub.customer.id;
  const payload = {
    stripe_customer_id: customerId,
    stripe_subscription_id: sub.id,
    subscription_status: mapStripeStatus(sub.status),
    subscription_plan: planFromSubscription(sub),
    current_period_end: periodEndFromSubscription(sub),
    updated_at: new Date().toISOString(),
  };

  if (userId) {
    await admin.from("profiles").update(payload).eq("id", userId);
    return;
  }
  await admin.from("profiles").update(payload).eq("stripe_customer_id", customerId);
}

/** Active Premium depuis une session Checkout (sans attendre le webhook). */
export async function syncFromCheckoutSession(sessionId: string, expectedUserId: string) {
  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  const sessionUser = session.metadata?.userId || session.client_reference_id;
  if (sessionUser && sessionUser !== expectedUserId) {
    throw new Error("Cette session de paiement ne correspond pas à votre compte.");
  }
  if (!session.subscription) {
    throw new Error("Aucun abonnement trouvé sur cette session.");
  }
  const sub = await stripe.subscriptions.retrieve(String(session.subscription));
  await applySubscriptionToProfile(sub, expectedUserId);
  return mapStripeStatus(sub.status);
}

/** Rattrapage : cherche un abonnement Stripe actif pour cet utilisateur. */
export async function syncFromStripeCustomer(input: {
  userId: string;
  email?: string | null;
  customerId?: string | null;
}) {
  const stripe = getStripe();
  let customerId = input.customerId ?? null;

  if (!customerId && input.email) {
    const found = await stripe.customers.list({ email: input.email, limit: 1 });
    customerId = found.data[0]?.id ?? null;
  }
  if (!customerId) return null;

  const subs = await stripe.subscriptions.list({ customer: customerId, status: "all", limit: 5 });
  const sub =
    subs.data.find((s) => s.status === "active" || s.status === "trialing" || s.status === "past_due") ??
    subs.data[0];
  if (!sub) return null;
  await applySubscriptionToProfile(sub, input.userId);
  return mapStripeStatus(sub.status);
}
