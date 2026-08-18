import { PremiumGate } from "@/components/premium/PremiumGate";
import { CompanyForm } from "@/components/dashboard/CompanyForm";
import { getUserProfile } from "@/lib/supabase/server";

export default async function ProfilPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  if (!profile.entitlements.canSaveCompany) {
    return <PremiumGate title="Profil entreprise" description="Sauvegardez vos coordonnées, SIRET, TVA et IBAN pour pré-remplir chaque facture." />;
  }
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Profil entreprise</h1>
        <p className="mt-1 text-sm text-muted-foreground">Ces informations sont réinjectées automatiquement dans le générateur.</p>
      </div>
      <CompanyForm initial={profile.company} />
    </div>
  );
}
