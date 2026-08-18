import { PremiumGate } from "@/components/premium/PremiumGate";
import { ClientsManager } from "@/components/dashboard/ClientsManager";
import { getUserProfile } from "@/lib/supabase/server";

export default async function ClientsPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  if (!profile.entitlements.canSaveClients) {
    return (
      <PremiumGate
        title="Carnet de clients"
        description="Enregistrez vos clients fréquents et réinjectez-les en un clic dans le générateur."
      />
    );
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Clients fréquents</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sauvegardez les destinataires pour pré-remplir le générateur.
        </p>
      </div>
      <ClientsManager />
    </div>
  );
}
