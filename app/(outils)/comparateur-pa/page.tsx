import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ToolShell } from "@/components/layout/ToolShell";
import { Disclaimer } from "@/components/legal/Disclaimer";
import { PLATFORMS } from "@/lib/pa/platforms";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Comparateur de Plateformes Agréées",
  description:
    "Comparez les Plateformes Agréées (ex-PDP) pour la facturation électronique : réception, émission, e-reporting, Chorus Pro, API.",
  path: "/comparateur-pa",
});

export default async function ComparateurPage() {
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <ToolShell showAds={entitlements.showAds}>
      <div className="mb-8 max-w-2xl">
        <p className="text-sm font-medium text-primary">Comparateur</p>
        <h1 className="mt-2 text-3xl sm:text-4xl">Choisir une Plateforme Agréée</h1>
        <p className="mt-3 text-muted-foreground leading-7">
          La réforme impose de transiter par une PA (ex-PDP) pour émettre et recevoir. Comparatif indépendant pour TPE, PME et indépendants.
        </p>
      </div>
      <Disclaimer className="mb-8">
        Informations indicatives, hors partenariat. Vérifiez le statut d’immatriculation PA sur impots.gouv.fr avant de signer.
      </Disclaimer>
      <div className="grid gap-5 md:grid-cols-2">
        {PLATFORMS.map((p) => (
          <Card key={p.id} className={p.highlighted ? "border-primary/40" : undefined}>
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>{p.name}</CardTitle>
                <p className="mt-1 text-sm text-muted-foreground">{p.tagline}</p>
              </div>
              {p.highlighted && <Badge variant="premium">Populaire</Badge>}
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-sm">
                <span className="text-muted-foreground">À partir de</span> {p.priceFrom}
              </p>
              <p className="text-sm">Idéal pour : {p.bestFor}</p>
              <div className="flex flex-wrap gap-1.5">
                {p.features.map((f) => (
                  <Badge key={f} variant="secondary">{f}</Badge>
                ))}
              </div>
              <Button asChild variant="outline" className="w-full">
                <a href={p.website} target="_blank" rel="noreferrer">Site officiel</a>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
      <div className="mt-10 overflow-hidden rounded-2xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Plateforme</TableHead>
              <TableHead>Réception</TableHead>
              <TableHead>Émission</TableHead>
              <TableHead>e-reporting</TableHead>
              <TableHead>Chorus Pro</TableHead>
              <TableHead>API</TableHead>
              <TableHead>Score</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {PLATFORMS.map((p) => (
              <TableRow key={p.id}>
                <TableCell className="font-medium">{p.name}</TableCell>
                <Cell ok={p.reception} />
                <Cell ok={p.emission} />
                <Cell ok={p.eReporting} />
                <Cell ok={p.chorusPro} />
                <Cell ok={p.api} />
                <TableCell>{p.score.toFixed(1)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </ToolShell>
  );
}

function Cell({ ok }: { ok: boolean }) {
  return (
    <TableCell>
      {ok ? <Check className="h-4 w-4 text-success" /> : <Minus className="h-4 w-4 text-muted-foreground" />}
    </TableCell>
  );
}
