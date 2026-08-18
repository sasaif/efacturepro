"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { PLANS } from "@/lib/plans";
import { cn } from "@/lib/utils";

export function PricingCards({
  isAuthenticated,
  isPremium,
}: {
  isAuthenticated?: boolean;
  isPremium?: boolean;
}) {
  const [yearly, setYearly] = useState(true);
  const [loading, setLoading] = useState(false);
  const premiumPrice = yearly ? PLANS.premium.priceYearly : PLANS.premium.priceMonthly;

  async function checkout() {
    if (!isAuthenticated) {
      window.location.href = "/inscription?next=/pricing";
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval: yearly ? "yearly" : "monthly" }),
      });
      const json = await res.json();
      if (!res.ok || !json.url) {
        toast.error(json.error || "Impossible de démarrer le paiement.");
        return;
      }
      window.location.href = json.url;
    } catch {
      toast.error("Erreur Stripe. Vérifiez la configuration.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-center gap-3 text-sm">
        <span className={!yearly ? "font-medium" : "text-muted-foreground"}>Mensuel</span>
        <Switch checked={yearly} onCheckedChange={setYearly} />
        <span className={yearly ? "font-medium" : "text-muted-foreground"}>
          Annuel <span className="text-success">-25 %</span>
        </span>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="lift">
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Free</p>
            <CardTitle className="text-3xl">0 €</CardTitle>
            <p className="text-sm text-muted-foreground">{PLANS.free.tagline}</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <ul className="space-y-2">
              {PLANS.free.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 text-success" /> {f}
                </li>
              ))}
            </ul>
            <Button asChild variant="outline" className="w-full">
              <Link href="/generateur">Commencer sans compte</Link>
            </Button>
          </CardContent>
        </Card>
        <Card className={cn("lift border-primary/40 ring-2 ring-primary/15")}>
          <CardHeader>
            <p className="text-xs font-medium uppercase tracking-wider text-primary">Premium</p>
            <CardTitle className="text-3xl">
              {yearly ? "9 €" : `${PLANS.premium.priceMonthly} €`}
              <span className="text-base font-normal text-muted-foreground"> / mois</span>
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {yearly ? `${premiumPrice} € HT facturés par an` : "Sans engagement"} · {PLANS.premium.tagline}
            </p>
          </CardHeader>
          <CardContent className="space-y-5">
            <ul className="space-y-2">
              {PLANS.premium.features.map((f) => (
                <li key={f} className="flex gap-2 text-sm">
                  <Check className="mt-0.5 h-4 w-4 text-success" /> {f}
                </li>
              ))}
            </ul>
            {isPremium ? (
              <Button asChild className="w-full">
                <Link href="/dashboard/facturation">Gérer mon abonnement</Link>
              </Button>
            ) : (
              <Button className="w-full" onClick={checkout} disabled={loading}>
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Passer Premium
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
