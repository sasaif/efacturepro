"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Building2, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { Party, SirenError, SirenResult } from "@/types";

export function SirenAutocomplete({
  label,
  value,
  onSelect,
  placeholder = "SIREN, SIRET ou raison sociale",
}: {
  label: string;
  value?: string;
  onSelect: (party: Partial<Party>, raw: SirenResult) => void;
  placeholder?: string;
}) {
  const [query, setQuery] = useState(value ?? "");
  const [results, setResults] = useState<SirenResult[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<SirenError | null>(null);
  const [warning, setWarning] = useState<SirenError | null>(null);
  const [selected, setSelected] = useState<SirenResult | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setQuery(value ?? "");
  }, [value]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (!boxRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  useEffect(() => {
    if (query.trim().length < 3) {
      setResults([]);
      setError(null);
      setWarning(null);
      return;
    }
    const handle = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/siren?q=${encodeURIComponent(query.trim())}`);
        const json = await res.json();
        setResults(json.results ?? []);
        setError(json.error ?? null);
        setWarning(json.warning ?? null);
        setOpen(true);
      } catch {
        setResults([]);
        setError({ code: "UPSTREAM", message: "Impossible de joindre l’API Sirene." });
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(handle);
  }, [query]);

  function pick(r: SirenResult) {
    onSelect(
      {
        name: r.name,
        siren: r.siren,
        siret: r.siret,
        vatNumber: r.vatNumber,
        address: r.address,
      },
      r
    );
    setSelected(r);
    setQuery(`${r.name} · ${r.siret || r.siren}`);
    setOpen(false);
    setWarning(
      r.isActive
        ? null
        : {
            code: "CLOSED",
            message: "Cette entreprise est fermée ou radiée. Vérifiez avant de facturer.",
          }
    );
  }

  return (
    <div className="relative space-y-1.5" ref={boxRef}>
      <Label>{label}</Label>
      <div className="relative">
        <Input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setSelected(null);
          }}
          placeholder={placeholder}
          autoComplete="off"
          aria-invalid={Boolean(error)}
        />
        {loading && <Loader2 className="absolute right-3 top-2.5 h-4 w-4 animate-spin text-muted-foreground" />}
      </div>
      {error && (
        <p className="flex items-start gap-1.5 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error.message}
        </p>
      )}
      {warning && !error && (
        <p className="flex items-start gap-1.5 text-xs text-amber-700">
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {warning.message}
        </p>
      )}

      {open && results.length > 0 && (
        <div className="absolute z-30 mt-1 max-h-80 w-full overflow-auto rounded-xl border bg-white p-1 shadow-lg">
          {results.map((r) => (
            <button
              key={`${r.siren}-${r.siret}`}
              type="button"
              className="flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-accent"
              onClick={() => pick(r)}
            >
              <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium">{r.name}</span>
                  {!r.isActive && <Badge variant="outline">Fermée</Badge>}
                </span>
                <span className="mt-0.5 block text-xs text-muted-foreground">
                  {r.siret || r.siren}
                  {r.address.postalCode ? ` · ${r.address.postalCode} ${r.address.city}` : ""}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {[r.legalForm, r.naf ? `${r.naf} ${r.nafLabel ?? ""}`.trim() : null]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>
            </button>
          ))}
        </div>
      )}

      {selected && (
        <div className="rounded-xl border bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-700">
          <p className="font-medium text-foreground">{selected.name}</p>
          <p>
            SIREN {selected.siren}
            {selected.siret ? ` · SIRET ${selected.siret}` : ""}
            {selected.vatNumber ? ` · TVA ${selected.vatNumber}` : ""}
          </p>
          {selected.address.line1 && (
            <p>
              {selected.address.line1}
              {selected.address.postalCode ? `, ${selected.address.postalCode} ${selected.address.city}` : ""}
            </p>
          )}
          <p>
            {[selected.legalForm, selected.naf ? `NAF ${selected.naf}` : null, selected.nafLabel, selected.workforce]
              .filter(Boolean)
              .join(" · ")}
          </p>
        </div>
      )}
    </div>
  );
}
