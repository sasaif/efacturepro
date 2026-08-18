"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { downloadBlob } from "@/lib/utils";
import type { InvoiceData } from "@/types";

const SAMPLE: InvoiceData[] = [];

/** Génération en lot Premium — JSON → ZIP PDF + XML. */
export function BatchGenerator() {
  const [raw, setRaw] = useState(JSON.stringify(SAMPLE, null, 2));
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const invoices = JSON.parse(raw) as InvoiceData[];
      if (!Array.isArray(invoices) || invoices.length === 0) {
        toast.error("Fournissez un tableau JSON de factures.");
        return;
      }

      const res = await fetch("/api/facturx/batch", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ invoices }),
      });
      const json = await res.json();
      if (!res.ok) {
        toast.error(json.error || "Lot refusé.");
        return;
      }

      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const file of json.files as Array<{ name: string; xml: string; pdfBase64: string }>) {
        zip.file(`${file.name}.xml`, file.xml);
        zip.file(`${file.name}.pdf`, Uint8Array.from(atob(file.pdfBase64), (c) => c.charCodeAt(0)));
      }
      downloadBlob(await zip.generateAsync({ type: "blob" }), "efacturepro-lot.zip");
      toast.success(`${json.count} facture(s) générée(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "JSON invalide.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <p className="text-sm text-muted-foreground">
          Collez un tableau JSON d’objets facture (même structure que le générateur). Maximum 50 fichiers.
        </p>
        <Textarea className="min-h-64 font-mono text-xs" value={raw} onChange={(e) => setRaw(e.target.value)} />
        <Button onClick={run} disabled={busy}>
          {busy ? "Génération…" : "Générer le ZIP"}
        </Button>
      </CardContent>
    </Card>
  );
}
