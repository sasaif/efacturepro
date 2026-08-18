import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getUserProfile } from "@/lib/supabase/server";
import { anonymousEntitlements } from "@/lib/auth";

export default async function OutilsLayout({ children }: { children: React.ReactNode }) {
  const profile = await getUserProfile();
  const entitlements = profile?.entitlements ?? anonymousEntitlements();

  return (
    <div className="flex min-h-screen flex-col">
      <Header isAuthenticated={Boolean(profile)} isPremium={entitlements.isPremium} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
