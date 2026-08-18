"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/layout/Logo";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard", label: "Accueil" },
  { href: "/dashboard/historique", label: "Historique" },
  { href: "/dashboard/batch", label: "Lot" },
  { href: "/dashboard/clients", label: "Clients" },
  { href: "/dashboard/profil", label: "Profil" },
  { href: "/dashboard/facturation", label: "Abonnement" },
];

export function DashboardMobileNav({ isPremium }: { isPremium?: boolean }) {
  const pathname = usePathname();
  return (
    <div className="border-b bg-white px-4 py-3 md:hidden">
      <div className="mb-2 flex items-center justify-between">
        <Logo />
        <span className="text-xs text-muted-foreground">{isPremium ? "Premium" : "Gratuit"}</span>
      </div>
      <nav className="flex gap-1 overflow-x-auto pb-1">
        {LINKS.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className={cn(
              "shrink-0 rounded-full px-3 py-1.5 text-xs",
              pathname === l.href ? "bg-primary text-white" : "bg-secondary text-foreground"
            )}
          >
            {l.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
