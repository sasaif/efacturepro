import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/Sidebar";
import { DashboardMobileNav } from "@/components/layout/DashboardMobileNav";
import { getUserProfile } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const profile = await getUserProfile();
  if (!profile) redirect("/connexion?next=/dashboard");

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden md:block">
        <Sidebar email={profile.email} isPremium={profile.entitlements.isPremium} />
      </div>
      <div className="min-w-0 flex-1">
        <DashboardMobileNav isPremium={profile.entitlements.isPremium} />
        <div className="mx-auto max-w-5xl px-4 py-8">{children}</div>
      </div>
    </div>
  );
}
