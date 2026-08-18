import { PremiumGate } from "@/components/premium/PremiumGate";
import { BatchGenerator } from "@/components/facturx/BatchGenerator";
import { getUserProfile } from "@/lib/supabase/server";

export default async function BatchPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  if (!profile.entitlements.canBatch) {
    return (
      <PremiumGate
        title="Génération en lot"
        description="Importez plusieurs factures et produisez les Factur-X d’un coup."
      />
    );
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Génération en lot</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Collez un JSON de factures pour générer un ZIP PDF + XML. Réservé à Premium.
        </p>
      </div>
      <BatchGenerator />
    </div>
  );
}
