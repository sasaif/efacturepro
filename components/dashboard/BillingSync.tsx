"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";

export function BillingSync() {
  const params = useSearchParams();
  const router = useRouter();
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    const sessionId = params.get("session_id");
    if (!params.get("success") && !sessionId) return;

    let cancelled = false;
    setMessage("Activation de votre abonnement Premium…");

    void fetch("/api/stripe/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId }),
    })
      .then(async (res) => {
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok) {
          setMessage(json.error || "Synchronisation incomplète. Rechargez la page.");
          return;
        }
        setMessage("Premium activé.");
        router.replace("/dashboard/facturation");
        router.refresh();
      })
      .catch(() => {
        if (!cancelled) setMessage("Impossible de synchroniser le paiement.");
      });

    return () => {
      cancelled = true;
    };
  }, [params, router]);

  if (!message) return null;
  return (
    <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
      {message}
    </p>
  );
}
