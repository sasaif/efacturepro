"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { SirenAutocomplete } from "@/components/facturx/SirenAutocomplete";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { emptyParty } from "@/lib/facturx/defaults";
import type { Party, SavedClient } from "@/types";

export function ClientsManager() {
  const [clients, setClients] = useState<SavedClient[]>([]);
  const [party, setParty] = useState<Party>(emptyParty());
  const [busy, setBusy] = useState(false);

  async function load() {
    const res = await fetch("/api/clients");
    const json = await res.json();
    if (res.ok) setClients(json.clients ?? []);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save() {
    if (!party.name) {
      toast.error("Indiquez au moins la raison sociale.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: party.name, party }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      toast.success("Client enregistré.");
      setParty(emptyParty());
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Enregistrement impossible.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/clients/${id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Suppression impossible.");
      return;
    }
    setClients((prev) => prev.filter((c) => c.id !== id));
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="grid gap-4 p-6 md:grid-cols-2">
          <div className="md:col-span-2">
            <SirenAutocomplete
              label="Recherche INSEE"
              value={party.name}
              onSelect={(partial) =>
                setParty({ ...party, ...partial, address: { ...party.address, ...partial.address } })
              }
            />
          </div>
          <Field label="Raison sociale" value={party.name} onChange={(v) => setParty({ ...party, name: v })} />
          <Field label="SIRET" value={party.siret ?? ""} onChange={(v) => setParty({ ...party, siret: v })} />
          <Field label="TVA" value={party.vatNumber ?? ""} onChange={(v) => setParty({ ...party, vatNumber: v })} />
          <Field label="E-mail" value={party.email ?? ""} onChange={(v) => setParty({ ...party, email: v })} />
          <div className="md:col-span-2">
            <Button onClick={save} disabled={busy}>
              Enregistrer le client
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {clients.length === 0 && (
          <p className="text-sm text-muted-foreground">Aucun client enregistré pour le moment.</p>
        )}
        {clients.map((c) => (
          <div key={c.id} className="flex items-center justify-between rounded-xl border bg-white px-4 py-3">
            <div>
              <p className="font-medium">{c.name}</p>
              <p className="text-xs text-muted-foreground">
                {c.party.siret || c.party.siren} · {c.party.address?.city}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={() => remove(c.id)} aria-label="Supprimer">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}
