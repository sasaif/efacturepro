"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Size = "micro" | "pme" | "eti" | "ge";

export function Simulator() {
  const [tva, setTva] = useState<boolean | null>(null);
  const [b2b, setB2b] = useState<boolean | null>(null);
  const [size, setSize] = useState<Size | null>(null);
  const [publicBuyer, setPublicBuyer] = useState<boolean | null>(null);

  const result = useMemo(() => {
    if (tva === null || b2b === null || size === null || publicBuyer === null) return null;
    if (!tva) {
      return {
        title: "Vous n’êtes probablement pas dans le périmètre B2B TVA",
        reception: "Non concerné (hors assujettis)",
        emission: "Non concerné",
        reporting: "Non",
        note: "La réforme cible les assujettis à la TVA établis en France. Vérifiez votre statut auprès de votre expert-comptable.",
      };
    }
    const big = size === "eti" || size === "ge";
    return {
      title: big
        ? "Vous êtes concerné dès septembre 2026 (émission + réception)"
        : "Réception dès 2026, émission au 1er septembre 2027",
      reception: "1er septembre 2026 — obligatoire via une Plateforme Agréée",
      emission: big
        ? "1er septembre 2026 — GE / ETI"
        : "1er septembre 2027 — TPE / PME / micro",
      reporting: b2b
        ? "e-reporting des opérations hors flux e-invoicing (B2C, international) à la même date que l’émission"
        : "e-reporting probable pour vos ventes B2C / export",
      note: publicBuyer
        ? "Vous facturez déjà le public via Chorus Pro : conservez ce canal B2G, et ajoutez une PA pour le B2B."
        : "Choisissez une Plateforme Agréée avant la date de réception. Utilisez eFacturePro pour préparer vos fichiers.",
    };
  }, [tva, b2b, size, publicBuyer]);

  return (
    <div className="space-y-4">
      <Question title="Êtes-vous assujetti à la TVA en France ?">
        <Choice active={tva === true} onClick={() => setTva(true)}>Oui</Choice>
        <Choice active={tva === false} onClick={() => setTva(false)}>Non / franchise en base uniquement</Choice>
      </Question>
      <Question title="Facturez-vous d’autres entreprises (B2B) ?">
        <Choice active={b2b === true} onClick={() => setB2b(true)}>Oui, principalement du B2B</Choice>
        <Choice active={b2b === false} onClick={() => setB2b(false)}>Non, surtout des particuliers</Choice>
      </Question>
      <Question title="Quelle est la taille de votre structure ?">
        <Choice active={size === "micro"} onClick={() => setSize("micro")}>Micro / auto-entrepreneur</Choice>
        <Choice active={size === "pme"} onClick={() => setSize("pme")}>TPE / PME</Choice>
        <Choice active={size === "eti"} onClick={() => setSize("eti")}>ETI</Choice>
        <Choice active={size === "ge"} onClick={() => setSize("ge")}>Grande entreprise</Choice>
      </Question>
      <Question title="Avez-vous des clients publics (État, collectivités) ?">
        <Choice active={publicBuyer === true} onClick={() => setPublicBuyer(true)}>Oui</Choice>
        <Choice active={publicBuyer === false} onClick={() => setPublicBuyer(false)}>Non</Choice>
      </Question>

      {result && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <CardContent className="space-y-3 p-6">
            <Badge variant="success">Résultat</Badge>
            <h2 className="font-display text-xl font-semibold">{result.title}</h2>
            <p><span className="font-medium">Réception : </span>{result.reception}</p>
            <p><span className="font-medium">Émission : </span>{result.emission}</p>
            <p><span className="font-medium">e-reporting : </span>{result.reporting}</p>
            <p className="text-sm text-muted-foreground">{result.note}</p>
            <div className="flex gap-2 pt-2">
              <Button asChild><a href="/generateur">Préparer une Factur-X</a></Button>
              <Button asChild variant="outline"><a href="/comparateur-pa">Comparer les PA</a></Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function Question({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="mb-3 font-medium">{title}</p>
        <div className="flex flex-wrap gap-2">{children}</div>
      </CardContent>
    </Card>
  );
}

function Choice({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <Button type="button" variant={active ? "default" : "outline"} onClick={onClick}>
      {children}
    </Button>
  );
}
