import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getUserProfile } from "@/lib/supabase/server";
import { PremiumGate } from "@/components/premium/PremiumGate";

export default async function SupportPage() {
  const profile = await getUserProfile();
  if (!profile) return null;
  if (!profile.entitlements.isPremium) {
    return (
      <PremiumGate
        title="Support prioritaire"
        description="Les abonnés Premium sont traités en priorité sous 24 h ouvrées."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-semibold">Support prioritaire</h1>
        <p className="mt-1 text-sm text-muted-foreground">Votre abonnement inclut une file dédiée.</p>
      </div>
      <Card>
        <CardContent className="space-y-3 p-6 text-sm leading-7">
          <Badge variant="success">Premium actif</Badge>
          <p>
            Écrivez à{" "}
            <a className="text-primary underline" href="mailto:unc.saif@gmail.com">
              unc.saif@gmail.com
            </a>{" "}
            en indiquant l’e-mail du compte ({profile.email}).
          </p>
          <p className="text-muted-foreground">
            Délai indicatif : 24 h ouvrées. Joignez le numéro de facture et le profil Factur-X concerné.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
