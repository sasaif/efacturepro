"use client";

import { toast } from "sonner";
import { GeneratorForm } from "@/components/facturx/GeneratorForm";
import type { Entitlements, InvoiceData, Party } from "@/types";

export function GeneratorClient({
  entitlements,
  savedCompany,
  canSave,
}: {
  entitlements: Entitlements;
  savedCompany?: Party | null;
  canSave?: boolean;
}) {
  return (
    <GeneratorForm
      entitlements={entitlements}
      savedCompany={savedCompany}
      onSaveHistory={
        canSave
          ? async (invoice: InvoiceData, pdf: Uint8Array, xml: string) => {
              try {
                const form = new FormData();
                form.set("invoice", JSON.stringify(invoice));
                form.set("xml", xml);
                form.set("pdf", new Blob([pdf as BlobPart], { type: "application/pdf" }), `${invoice.number}.pdf`);
                const res = await fetch("/api/invoices", { method: "POST", body: form });
                if (!res.ok) {
                  const json = await res.json().catch(() => ({}));
                  throw new Error(json.error || "Historique indisponible");
                }
              } catch {
                toast.message("Facture générée, mais l’historique n’a pas pu être enregistré.");
              }
            }
          : undefined
      }
    />
  );
}
