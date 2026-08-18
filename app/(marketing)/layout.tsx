import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { getUserProfile } from "@/lib/supabase/server";

export default async function MarketingLayout({ children }: { children: React.ReactNode }) {
  const profile = await getUserProfile();
  return (
    <div className="flex min-h-screen flex-col">
      <Header isAuthenticated={Boolean(profile)} isPremium={profile?.entitlements.isPremium} />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
