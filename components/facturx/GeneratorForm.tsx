"use client";

import { useEffect, useMemo, useState } from "react";
import { Download, Loader2, Plus, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { AdSlot } from "@/components/ads/AdSlot";
import { SirenAutocomplete } from "@/components/facturx/SirenAutocomplete";
import { Viewer } from "@/components/facturx/Viewer";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { defaultInvoice, emptyLine, UNIT_CODES, VAT_RATES } from "@/lib/facturx/defaults";
import { invoiceToCiiXml } from "@/lib/facturx/xml";
import { buildVisualInvoicePdf, embedXmlFallback } from "@/lib/facturx/pdf";
import { computeTotals } from "@/lib/facturx/totals";
import { PROFILE_META, isPremiumProfile } from "@/lib/facturx/profiles";
import { canGenerateFree, incrementUsage, remainingFree } from "@/lib/usage";
import { downloadBlob, formatEur } from "@/lib/utils";
import type { Entitlements, FacturxProfile, InvoiceData, Party, SavedClient } from "@/types";

function PartyFields({
  title,
  party,
  onChange,
}: {
  title: string;
  party: Party;
  onChange: (next: Party) => void;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="md:col-span-2">
          <SirenAutocomplete
            label="Recherche INSEE (SIREN / SIRET)"
            value={party.name}
            onSelect={(partial) => onChange({ ...party, ...partial, address: { ...party.address, ...partial.address } })}
          />
        </div>
        <Field label="Raison sociale" value={party.name} onChange={(v) => onChange({ ...party, name: v })} />
        <Field label="SIRET" value={party.siret ?? ""} onChange={(v) => onChange({ ...party, siret: v })} />
        <Field label="SIREN" value={party.siren ?? ""} onChange={(v) => onChange({ ...party, siren: v })} />
        <Field label="N° TVA" value={party.vatNumber ?? ""} onChange={(v) => onChange({ ...party, vatNumber: v })} />
        <Field label="Adresse" value={party.address.line1} onChange={(v) => onChange({ ...party, address: { ...party.address, line1: v } })} />
        <Field label="Code postal" value={party.address.postalCode} onChange={(v) => onChange({ ...party, address: { ...party.address, postalCode: v } })} />
        <Field label="Ville" value={party.address.city} onChange={(v) => onChange({ ...party, address: { ...party.address, city: v } })} />
        <Field label="E-mail" value={party.email ?? ""} onChange={(v) => onChange({ ...party, email: v })} />
      </CardContent>
    </Card>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function GeneratorForm({
  entitlements,
  savedCompany,
  onSaveHistory,
  sourcePdf,
}: {
  entitlements: Entitlements;
  savedCompany?: Party | null;
  onSaveHistory?: (invoice: InvoiceData, pdf: Uint8Array, xml: string) => Promise<void>;
  sourcePdf?: File | null;
}) {
  const [invoice, setInvoice] = useState<InvoiceData>(defaultInvoice);
  const [busy, setBusy] = useState(false);
  const [xml, setXml] = useState<string>();
  const [pdfUrl, setPdfUrl] = useState<string>();
  const [remaining, setRemaining] = useState(remainingFree());
  const [clients, setClients] = useState<SavedClient[]>([]);

  useEffect(() => {
    if (savedCompany?.name) {
      setInvoice((prev) => ({ ...prev, seller: { ...prev.seller, ...savedCompany } }));
    }
  }, [savedCompany]);

  useEffect(() => {
    if (!entitlements.canSaveClients) return;
    void fetch("/api/clients")
      .then((r) => r.json())
      .then((json) => setClients(json.clients ?? []))
      .catch(() => setClients([]));
  }, [entitlements.canSaveClients]);

  const totals = useMemo(() => computeTotals(invoice), [invoice]);
  const lockedProfile = isPremiumProfile(invoice.profile) && !entitlements.isPremium;

  async function generate() {
    if (!invoice.seller.name || !invoice.buyer.name || !invoice.number) {
      toast.error("Renseignez au minimum le vendeur, le client et le numéro de facture.");
      return;
    }
    if (!entitlements.isPremium && !canGenerateFree()) {
      toast.error("Quota quotidien atteint. Passez Premium pour continuer.");
      return;
    }
    if (lockedProfile) {
      toast.error("Ce profil Factur-X est réservé à Premium.");
      return;
    }

    setBusy(true);
    try {
      const generatedXml = invoiceToCiiXml(invoice);
      const visual = sourcePdf
        ? new Uint8Array(await sourcePdf.arrayBuffer())
        : await buildVisualInvoicePdf(invoice);
      let finalPdf = visual;

      try {
        const form = new FormData();
        form.set("xml", generatedXml);
        form.set("profile", invoice.profile);
        form.set("pdf", new Blob([visual as BlobPart], { type: "application/pdf" }), "invoice.pdf");
        const endpoint = sourcePdf ? "/api/facturx/convert" : "/api/facturx/generate";
        if (sourcePdf) form.set("invoice", JSON.stringify(invoice));
        const res = await fetch(endpoint, { method: "POST", body: form });
        if (res.ok) {
          const buf = new Uint8Array(await res.arrayBuffer());
          finalPdf = buf;
        } else {
          finalPdf = await embedXmlFallback(visual, generatedXml);
        }
      } catch {
        finalPdf = await embedXmlFallback(visual, generatedXml);
      }

      const blob = new Blob([finalPdf as BlobPart], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      setPdfUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setXml(generatedXml);

      if (!entitlements.isPremium) {
        incrementUsage();
        setRemaining(remainingFree());
      }

      if (entitlements.canHistory && onSaveHistory) {
        await onSaveHistory(invoice, finalPdf, generatedXml);
      }

      toast.success("Facture Factur-X générée.");
    } catch (err) {
      console.error(err);
      toast.error("La génération a échoué. Réessayez.");
    } finally {
      setBusy(false);
    }
  }

  async function downloadAll() {
    if (!xml || !pdfUrl) return;
    const pdf = await fetch(pdfUrl).then((r) => r.blob());
    downloadBlob(pdf, `${invoice.number}.pdf`);
    downloadBlob(new Blob([xml], { type: "application/xml" }), `${invoice.number}.xml`);

    if (entitlements.canMultiExport) {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      zip.file(`${invoice.number}.pdf`, await pdf.arrayBuffer());
      zip.file(`${invoice.number}.xml`, xml);
      const packed = await zip.generateAsync({ type: "blob" });
      downloadBlob(packed, `${invoice.number}-facturx.zip`);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <div className="space-y-6">
        <PartyFields
          title="Émetteur (vendeur)"
          party={invoice.seller}
          onChange={(seller) => setInvoice({ ...invoice, seller })}
        />
        <Card>
          <CardHeader>
            <CardTitle>Coordonnées bancaires</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Field label="IBAN" value={invoice.seller.iban ?? ""} onChange={(v) => setInvoice({ ...invoice, seller: { ...invoice.seller, iban: v } })} />
            <Field label="BIC" value={invoice.seller.bic ?? ""} onChange={(v) => setInvoice({ ...invoice, seller: { ...invoice.seller, bic: v } })} />
          </CardContent>
        </Card>
        {entitlements.canSaveClients && (
          <Card>
            <CardHeader>
              <CardTitle>Clients fréquents</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1 space-y-1.5">
                <Label>Réutiliser un client</Label>
                <Select
                  onValueChange={(id) => {
                    const found = clients.find((c) => c.id === id);
                    if (found) setInvoice({ ...invoice, buyer: { ...invoice.buyer, ...found.party } });
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un client enregistré" />
                  </SelectTrigger>
                  <SelectContent>
                    {clients.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={async () => {
                  if (!invoice.buyer.name) {
                    toast.error("Renseignez d’abord le destinataire.");
                    return;
                  }
                  const res = await fetch("/api/clients", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ name: invoice.buyer.name, party: invoice.buyer }),
                  });
                  const json = await res.json();
                  if (!res.ok) {
                    toast.error(json.error || "Impossible d’enregistrer le client.");
                    return;
                  }
                  setClients((prev) => [...prev, json.client]);
                  toast.success("Client enregistré.");
                }}
              >
                Enregistrer ce client
              </Button>
            </CardContent>
          </Card>
        )}

        <PartyFields
          title="Destinataire (acheteur)"
          party={invoice.buyer}
          onChange={(buyer) => setInvoice({ ...invoice, buyer })}
        />

        <Card>
          <CardHeader>
            <CardTitle>Facture</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <Field label="Numéro" value={invoice.number} onChange={(v) => setInvoice({ ...invoice, number: v })} />
            <div className="space-y-1.5">
              <Label>Type</Label>
              <Select value={invoice.typeCode} onValueChange={(v) => setInvoice({ ...invoice, typeCode: v as InvoiceData["typeCode"] })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="380">Facture (380)</SelectItem>
                  <SelectItem value="381">Avoir (381)</SelectItem>
                  <SelectItem value="384">Facture rectificative (384)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Field label="Date d’émission" type="date" value={invoice.issueDate} onChange={(v) => setInvoice({ ...invoice, issueDate: v })} />
            <Field label="Date d’échéance" type="date" value={invoice.dueDate ?? ""} onChange={(v) => setInvoice({ ...invoice, dueDate: v })} />
            <Field label="Réf. commande" value={invoice.purchaseOrderRef ?? ""} onChange={(v) => setInvoice({ ...invoice, purchaseOrderRef: v })} />
            <div className="space-y-1.5">
              <Label>Profil Factur-X</Label>
              <Select value={invoice.profile} onValueChange={(v) => setInvoice({ ...invoice, profile: v as FacturxProfile })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {(Object.keys(PROFILE_META) as FacturxProfile[]).map((key) => (
                    <SelectItem key={key} value={key}>
                      {PROFILE_META[key].label}
                      {PROFILE_META[key].premium ? " · Premium" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="md:col-span-2">
              <Label>Mentions / notes</Label>
              <Textarea className="mt-1.5" value={invoice.notes ?? ""} onChange={(e) => setInvoice({ ...invoice, notes: e.target.value })} />
            </div>
          </CardContent>
        </Card>

        {lockedProfile && (
          <PremiumGate
            title="Profil Extended"
            description="Le profil Extended (extensions sectorielles) est réservé à Premium. EN 16931 est inclus dans la version gratuite."
          />
        )}

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>Lignes</CardTitle>
            <Button type="button" variant="outline" size="sm" onClick={() => setInvoice({ ...invoice, lines: [...invoice.lines, emptyLine()] })}>
              <Plus className="h-4 w-4" /> Ajouter
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {invoice.lines.map((line, index) => (
              <div key={line.id} className="grid gap-3 rounded-xl border p-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <Label>Description</Label>
                  <Input className="mt-1" value={line.description} onChange={(e) => {
                    const lines = [...invoice.lines];
                    lines[index] = { ...line, description: e.target.value };
                    setInvoice({ ...invoice, lines });
                  }} />
                </div>
                <div className="md:col-span-2">
                  <Label>Qté</Label>
                  <Input className="mt-1" type="number" min={0} step="0.01" value={line.quantity} onChange={(e) => {
                    const lines = [...invoice.lines];
                    lines[index] = { ...line, quantity: Number(e.target.value) };
                    setInvoice({ ...invoice, lines });
                  }} />
                </div>
                <div className="md:col-span-2">
                  <Label>Unité</Label>
                  <Select value={line.unitCode} onValueChange={(v) => {
                    const lines = [...invoice.lines];
                    lines[index] = { ...line, unitCode: v };
                    setInvoice({ ...invoice, lines });
                  }}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {UNIT_CODES.map((u) => <SelectItem key={u.value} value={u.value}>{u.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label>P.U. HT</Label>
                  <Input className="mt-1" type="number" min={0} step="0.01" value={line.unitPrice} onChange={(e) => {
                    const lines = [...invoice.lines];
                    lines[index] = { ...line, unitPrice: Number(e.target.value) };
                    setInvoice({ ...invoice, lines });
                  }} />
                </div>
                <div className="flex items-end md:col-span-1">
                  <Button type="button" variant="ghost" size="icon" onClick={() => setInvoice({ ...invoice, lines: invoice.lines.filter((l) => l.id !== line.id) })}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
                <div className="md:col-span-3">
                  <Label>TVA</Label>
                  <Select value={String(line.vatRate)} onValueChange={(v) => {
                    const lines = [...invoice.lines];
                    lines[index] = { ...line, vatRate: Number(v), vatCategory: Number(v) === 0 ? "Z" : "S" };
                    setInvoice({ ...invoice, lines });
                  }}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VAT_RATES.map((r) => <SelectItem key={r} value={String(r)}>{r} %</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {(xml || pdfUrl) && (
          <div className="space-y-4">
            <Viewer xml={xml} pdfUrl={pdfUrl} />
            {entitlements.showAds && <AdSlot placement="result" />}
          </div>
        )}
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <Card>
          <CardHeader>
            <CardTitle>Totaux</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Total HT" value={formatEur(totals.lineTotal)} />
            <Row label="TVA" value={formatEur(totals.taxTotal)} />
            <Row label="Total TTC" value={formatEur(totals.grandTotal)} strong />
            <Row label="Net à payer" value={formatEur(totals.duePayable)} strong />
            {!entitlements.isPremium && (
              <p className="pt-2 text-xs text-muted-foreground">
                {remaining} génération(s) restante(s) aujourd’hui.
              </p>
            )}
            <Button className="mt-3 w-full" size="lg" onClick={generate} disabled={busy || lockedProfile}>
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Générer Factur-X
            </Button>
            <Button className="w-full" variant="outline" disabled={!xml} onClick={downloadAll}>
              <Download className="h-4 w-4" />
              {entitlements.canMultiExport ? "Exporter PDF + XML + ZIP" : "Télécharger PDF et XML"}
            </Button>
          </CardContent>
        </Card>
      </aside>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={strong ? "font-semibold" : ""}>{value}</span>
    </div>
  );
}
