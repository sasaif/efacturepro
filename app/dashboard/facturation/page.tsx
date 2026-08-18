import { Suspense } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BillingActions } from "@/components/dashboard/BillingActions";
import { BillingSync } from "@/components/dashboard/BillingSync";
import { getUserProfile } from "@/lib/supabase/server";
import { formatDateFr } from "@/lib/utils";

export default async function BillingPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  const premium = profile.entitlements.isPremium;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Abonnement</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Gérez votre plan, vos factures Stripe et votre moyen de paiement.
        </p>
      </div>
      <Suspense>
        <BillingSync />
      </Suspense>
      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Statut actuel</CardTitle>
          <Badge variant={premium ? "success" : "secondary"}>
            {premium ? "Premium actif" : profile.subscription_status}
          </Badge>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>Plan : {profile.subscription_plan ?? "aucun"}</p>
          <p>Fin de période : {profile.current_period_end ? formatDateFr(profile.current_period_end) : "—"}</p>
          <BillingActions isPremium={premium} hasCustomer={Boolean(profile.stripe_customer_id)} />
        </CardContent>
      </Card>
    </div>
  );
}
