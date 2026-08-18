import { PremiumGate } from "@/components/premium/PremiumGate";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { createServerClient, getUserProfile } from "@/lib/supabase/server";
import { formatDateFr, formatEur } from "@/lib/utils";

export default async function HistoryPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  if (!profile.entitlements.canHistory) {
    return <PremiumGate title="Historique Premium" description="Retrouvez toutes vos factures générées, re-téléchargeables à tout moment." />;
  }

  const supabase = await createServerClient();
  const { data } = await supabase
    .from("invoices")
    .select("*")
    .eq("user_id", profile.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Historique</h1>
        <p className="mt-1 text-sm text-muted-foreground">Factures générées et archivées sur votre compte.</p>
      </div>
      <div className="overflow-hidden rounded-2xl border bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Numéro</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Profil</TableHead>
              <TableHead>Montant</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Fichiers</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {(data ?? []).map((inv) => (
              <TableRow key={inv.id}>
                <TableCell className="font-medium">{inv.invoice_number}</TableCell>
                <TableCell>{inv.buyer_name}</TableCell>
                <TableCell><Badge variant="premium">{inv.profile}</Badge></TableCell>
                <TableCell>{formatEur(Number(inv.grand_total), inv.currency)}</TableCell>
                <TableCell>{formatDateFr(inv.created_at)}</TableCell>
                <TableCell className="space-x-2">
                  <a className="text-primary underline" href={`/api/invoices/${inv.id}/download?kind=pdf`}>
                    PDF
                  </a>
                  <a className="text-primary underline" href={`/api/invoices/${inv.id}/download?kind=xml`}>
                    XML
                  </a>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
        {(data ?? []).length === 0 && (
          <p className="p-6 text-sm text-muted-foreground">Aucune facture pour le moment.</p>
        )}
      </div>
    </div>
  );
}
