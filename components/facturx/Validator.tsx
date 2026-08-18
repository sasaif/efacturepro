"use client";

import { useState } from "react";
import { FileSearch, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { ResultCard } from "@/components/facturx/ResultCard";
import { Viewer } from "@/components/facturx/Viewer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { validateXmlStructure } from "@/lib/facturx/validate-basic";
import type { Entitlements, ValidationResult } from "@/types";
import { PremiumGate } from "@/components/premium/PremiumGate";

export function Validator({ entitlements }: { entitlements: Entitlements }) {
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [xml, setXml] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [schematron, setSchematron] = useState(false);

  async function onFile(file: File) {
    setBusy(true);
    try {
      const form = new FormData();
      form.set("file", file);
      form.set("schematron", schematron && entitlements.isPremium ? "1" : "0");
      const res = await fetch("/api/facturx/validate", { method: "POST", body: form });
      if (res.ok) {
        const json = (await res.json()) as ValidationResult;
        setResult(json);
        setXml(json.xml);
        return;
      }
      const text = await file.text();
      if (text.includes("<")) {
        const local = validateXmlStructure(text);
        setResult(local);
        setXml(text);
        toast.message("Validation locale (structure). Le contrôle officiel XSD n’a pas pu être exécuté.");
      } else {
        toast.error("Fichier non reconnu. Déposez un PDF Factur-X ou un XML CII.");
      }
    } catch {
      toast.error("Impossible de valider ce fichier.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-6">
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed bg-secondary/30 px-6 py-14 text-center hover:bg-secondary/60">
            <Upload className="mb-3 h-8 w-8 text-primary" />
            <p className="font-medium">Déposez un PDF Factur-X ou un XML CII</p>
            <p className="mt-1 text-sm text-muted-foreground">Contrôle XSD officiel + extraction du XML embarqué.</p>
            <input
              type="file"
              accept=".pdf,.xml,application/pdf,text/xml,application/xml"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void onFile(file);
              }}
            />
          </label>
          <div className="mt-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Switch
                id="schematron"
                checked={schematron}
                onCheckedChange={setSchematron}
                disabled={!entitlements.isPremium}
              />
              <Label htmlFor="schematron">Règles métier EN 16931 (Schematron)</Label>
            </div>
            <Button variant="outline" disabled>
              <FileSearch className="h-4 w-4" />
              {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Prêt"}
            </Button>
          </div>
        </CardContent>
      </Card>
      {schematron && !entitlements.isPremium && (
        <PremiumGate
          title="Validation Schematron EN 16931"
          description="Le contrôle des règles métier BR-* est réservé aux comptes Premium."
        />
      )}
      {result && <ResultCard result={result} />}
      {xml && <Viewer xml={xml} />}
    </div>
  );
}
