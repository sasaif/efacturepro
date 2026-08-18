"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function BillingActions({
  isPremium,
  hasCustomer,
}: {
  isPremium: boolean;
  hasCustomer: boolean;
}) {
  const [busy, setBusy] = useState<"monthly" | "yearly" | "portal" | null>(null);

  async function checkout(interval: "monthly" | "yearly") {
    setBusy(interval);
    try {
      const res = await fetch("/api/stripe/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ interval }),
      });
      const json = await res.json();
      if (!json.url) throw new Error(json.error || "Checkout indisponible");
      window.location.href = json.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur Stripe");
    } finally {
      setBusy(null);
    }
  }

  async function portal() {
    setBusy("portal");
    try {
      const res = await fetch("/api/stripe/portal", { method: "POST" });
      const json = await res.json();
      if (!json.url) throw new Error(json.error || "Portail indisponible");
      window.location.href = json.url;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Erreur Stripe");
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2 pt-2">
      {!isPremium && (
        <>
          <Button onClick={() => checkout("monthly")} disabled={busy !== null}>
            Premium mensuel — 12 €
          </Button>
          <Button variant="outline" onClick={() => checkout("yearly")} disabled={busy !== null}>
            Premium annuel — 108 €
          </Button>
        </>
      )}
      {hasCustomer && (
        <Button variant={isPremium ? "default" : "outline"} onClick={portal} disabled={busy !== null}>
          Gérer mon abonnement
        </Button>
      )}
      {!isPremium && (
        <Button
          variant="outline"
          onClick={async () => {
            const res = await fetch("/api/stripe/sync", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
            if (res.ok) window.location.reload();
            else toast.error("Aucun abonnement Stripe trouvé pour ce compte.");
          }}
        >
          J’ai déjà payé — activer Premium
        </Button>
      )}
    </div>
  );
}
