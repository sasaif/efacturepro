import Link from "next/link";
import { FileCheck2, History, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PremiumGate } from "@/components/premium/PremiumGate";
import { createServerClient, getUserProfile } from "@/lib/supabase/server";
import { formatEur } from "@/lib/utils";

export default async function DashboardPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  const premium = profile.entitlements.isPremium;

  let invoices: Array<{ id: string; invoice_number: string; buyer_name: string; grand_total: number; created_at: string }> = [];
  if (premium) {
    const supabase = await createServerClient();
    const { data } = await supabase
      .from("invoices")
      .select("id, invoice_number, buyer_name, grand_total, created_at")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(5);
    invoices = data ?? [];
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Bonjour{profile.full_name ? `, ${profile.full_name}` : ""}</p>
          <h1 className="font-display text-3xl font-semibold">Tableau de bord</h1>
        </div>
        <Badge variant={premium ? "success" : "secondary"}>{premium ? "Premium" : "Gratuit"}</Badge>
      </div>

      {!premium && (
        <PremiumGate
          title="Passez Premium pour débloquer l’espace pro"
          description="Historique, batch, clients fréquents, profil Extended, zéro publicité."
        />
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <FileCheck2 className="h-4 w-4 text-primary" /> Générer
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Button asChild className="w-full">
              <Link href="/generateur">Nouvelle facture</Link>
            </Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <History className="h-4 w-4 text-primary" /> Historique
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold">{premium ? invoices.length : "—"}</p>
            <p className="text-xs text-muted-foreground">dernières factures</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Sparkles className="h-4 w-4 text-primary" /> Offre
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              {premium ? "Sans publicité, générations illimitées." : "8 générations / jour · publicités affichées."}
            </p>
          </CardContent>
        </Card>
      </div>

      {premium && (
        <Card>
          <CardHeader>
            <CardTitle>Dernières factures</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {invoices.length === 0 && <p className="text-sm text-muted-foreground">Aucune facture enregistrée pour l’instant.</p>}
            {invoices.map((inv) => (
              <div key={inv.id} className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm">
                <span className="font-medium">{inv.invoice_number}</span>
                <span className="text-muted-foreground">{inv.buyer_name}</span>
                <span>{formatEur(Number(inv.grand_total))}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
