"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  FileStack,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  Sparkles,
  Users,
  UserRound,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";
import { createClient } from "@/lib/supabase/client";

const ITEMS = [
  { href: "/dashboard", label: "Vue d’ensemble", icon: LayoutDashboard },
  { href: "/dashboard/historique", label: "Historique", icon: History },
  { href: "/dashboard/batch", label: "Génération en lot", icon: FileStack },
  { href: "/dashboard/clients", label: "Clients fréquents", icon: Users },
  { href: "/dashboard/profil", label: "Profil entreprise", icon: UserRound },
  { href: "/dashboard/facturation", label: "Abonnement", icon: CreditCard },
  { href: "/dashboard/support", label: "Support prioritaire", icon: LifeBuoy },
];

export function Sidebar({
  email,
  isPremium,
}: {
  email?: string | null;
  isPremium?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <aside className="flex h-full w-64 flex-col bg-sidebar text-sidebar-foreground">
      <div className="px-5 py-5">
        <Link href="/">
          <Logo light />
        </Link>
      </div>
      <nav className="flex-1 space-y-1 px-3">
        {ITEMS.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-indigo-100/80 hover:bg-white/10 hover:text-white",
                active && "bg-white/12 text-white"
              )}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-white/8 px-3 py-2">
          <Sparkles className="h-4 w-4 text-emerald-300" />
          <div>
            <p className="text-xs font-medium text-white">{isPremium ? "Premium" : "Gratuit"}</p>
            <p className="truncate text-[11px] text-indigo-200">{email}</p>
          </div>
        </div>
        <button
          onClick={signOut}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-indigo-100/80 hover:bg-white/10 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
