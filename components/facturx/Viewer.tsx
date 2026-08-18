"use client";

import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function Viewer({
  xml,
  pdfUrl,
}: {
  xml?: string;
  pdfUrl?: string;
}) {
  const pretty = useMemo(() => xml ?? "", [xml]);

  return (
    <Tabs defaultValue={pdfUrl ? "pdf" : "xml"}>
      <TabsList>
        {pdfUrl && <TabsTrigger value="pdf">Aperçu PDF</TabsTrigger>}
        {xml && <TabsTrigger value="xml">XML CII</TabsTrigger>}
      </TabsList>
      {pdfUrl && (
        <TabsContent value="pdf">
          <iframe title="Aperçu facture" src={pdfUrl} className="h-[640px] w-full rounded-xl border bg-white" />
        </TabsContent>
      )}
      {xml && (
        <TabsContent value="xml">
          <pre className="max-h-[640px] overflow-auto rounded-xl border bg-slate-950 p-4 text-xs leading-5 text-slate-100">
            {pretty}
          </pre>
        </TabsContent>
      )}
    </Tabs>
  );
}
