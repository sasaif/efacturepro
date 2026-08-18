"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { invoiceToCiiXml } from "@/lib/facturx/xml";
import { buildVisualInvoicePdf, embedXmlFallback } from "@/lib/facturx/pdf";
import { downloadBlob } from "@/lib/utils";
import type { InvoiceData } from "@/types";

export function BatchClient() {
  const [raw, setRaw] = useState("[]");
  const [busy, setBusy] = useState(false);

  async function run() {
    setBusy(true);
    try {
      const parsed = JSON.parse(raw) as InvoiceData[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        toast.error("Fournissez un tableau JSON de factures.");
        return;
      }
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      for (const invoice of parsed) {
        const xml = invoiceToCiiXml(invoice);
        const pdf = await embedXmlFallback(await buildVisualInvoicePdf(invoice), xml);
        zip.file(`${invoice.number || "facture"}.pdf`, pdf);
        zip.file(`${invoice.number || "facture"}.xml`, xml);
      }
      const blob = await zip.generateAsync({ type: "blob" });
      downloadBlob(blob, "facturx-lot.zip");
      toast.success(`${parsed.length} facture(s) générée(s).`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Lot invalide.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4 p-6">
        <Textarea className="min-h-64 font-mono text-xs" value={raw} onChange={(e) => setRaw(e.target.value)} />
        <Button onClick={run} disabled={busy}>Générer le ZIP</Button>
      </CardContent>
    </Card>
  );
}
