"use client";

import { useState } from "react";
import { toast } from "sonner";
import { SirenAutocomplete } from "@/components/facturx/SirenAutocomplete";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { emptyParty } from "@/lib/facturx/defaults";
import { createClient } from "@/lib/supabase/client";
import type { Party } from "@/types";

export function CompanyForm({ initial }: { initial: Party | null }) {
  const [party, setParty] = useState<Party>(initial ?? emptyParty());
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error("Non connecté");
      const { error } = await supabase.from("profiles").update({ company: party }).eq("id", user.id);
      if (error) throw error;
      toast.success("Profil entreprise enregistré.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card>
      <CardContent className="grid gap-4 p-6 md:grid-cols-2">
        <div className="md:col-span-2">
          <SirenAutocomplete
            label="Recherche INSEE"
            value={party.name}
            onSelect={(partial) => setParty({ ...party, ...partial, address: { ...party.address, ...partial.address } })}
          />
        </div>
        <Field label="Raison sociale" value={party.name} onChange={(v) => setParty({ ...party, name: v })} />
        <Field label="SIRET" value={party.siret ?? ""} onChange={(v) => setParty({ ...party, siret: v })} />
        <Field label="TVA" value={party.vatNumber ?? ""} onChange={(v) => setParty({ ...party, vatNumber: v })} />
        <Field label="E-mail" value={party.email ?? ""} onChange={(v) => setParty({ ...party, email: v })} />
        <Field label="Adresse" value={party.address.line1} onChange={(v) => setParty({ ...party, address: { ...party.address, line1: v } })} />
        <Field label="Code postal" value={party.address.postalCode} onChange={(v) => setParty({ ...party, address: { ...party.address, postalCode: v } })} />
        <Field label="Ville" value={party.address.city} onChange={(v) => setParty({ ...party, address: { ...party.address, city: v } })} />
        <Field label="IBAN" value={party.iban ?? ""} onChange={(v) => setParty({ ...party, iban: v })} />
        <Field label="BIC" value={party.bic ?? ""} onChange={(v) => setParty({ ...party, bic: v })} />
        <div className="md:col-span-2">
          <Button onClick={save} disabled={busy}>Enregistrer</Button>
        </div>
      </CardContent>
    </Card>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
