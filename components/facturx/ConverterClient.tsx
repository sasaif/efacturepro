"use client";

import { useState } from "react";
import { Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { GeneratorForm } from "@/components/facturx/GeneratorForm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { Entitlements } from "@/types";

export function ConverterClient({ entitlements }: { entitlements: Entitlements }) {
  const [fileName, setFileName] = useState<string>();
  const [ready, setReady] = useState(false);
  const [sourcePdf, setSourcePdf] = useState<File | null>(null);

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="font-medium">1. Importez votre PDF source</p>
            <p className="text-sm text-muted-foreground">
              {fileName ? `Fichier chargé : ${fileName}` : "Le visuel d’origine sera conservé lorsque c’est possible."}
            </p>
          </div>
          <label>
            <input
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setFileName(file.name);
                setSourcePdf(file);
                setReady(true);
                toast.success("PDF importé. Complétez les données ci-dessous.");
              }}
            />
            <Button asChild variant="outline">
              <span>
                <Upload className="h-4 w-4" /> Choisir un PDF
              </span>
            </Button>
          </label>
        </CardContent>
      </Card>
      {ready ? (
        <GeneratorForm entitlements={entitlements} sourcePdf={sourcePdf} />
      ) : (
        <p className="text-sm text-muted-foreground">
          Astuce : si vous n’avez pas encore de PDF, utilisez directement le{" "}
          <a className="text-primary underline" href="/generateur">
            générateur
          </a>
          .
        </p>
      )}
      {!entitlements.isPremium && ready && (
        <p className="flex items-center gap-2 text-xs text-muted-foreground">
          <Loader2 className="h-3 w-3" /> Conversion unitaire. Le lot (batch) est réservé à Premium.
        </p>
      )}
    </div>
  );
}
