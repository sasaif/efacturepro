"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/layout/Logo";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getMessages } from "@/lib/i18n";

export function Header({
  isAuthenticated = false,
  isPremium = false,
}: {
  isAuthenticated?: boolean;
  isPremium?: boolean;
}) {
  const t = getMessages();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const nav = [
    { href: "/generateur", label: t.nav.generator },
    { href: "/validateur", label: t.nav.validator },
    { href: "/convertisseur", label: t.nav.converter },
    { href: "/comparateur-pa", label: t.nav.platforms },
    { href: "/simulateur", label: t.nav.simulator },
    { href: "/blog", label: t.nav.blog },
    { href: "/pricing", label: t.nav.pricing },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" aria-label={t.nav.home} className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-0.5 xl:flex" aria-label="Navigation principale">
          {nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "rounded-lg px-2.5 py-2 text-[13px] text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
                pathname === item.href && "bg-secondary text-foreground"
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 sm:flex">
          {isAuthenticated ? (
            <Button asChild variant={isPremium ? "default" : "outline"} size="sm">
              <Link href="/dashboard">{isPremium ? t.nav.dashboard : t.nav.premiumSpace}</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/connexion">{t.nav.login}</Link>
              </Button>
              <Button asChild size="sm">
                <Link href="/inscription">{t.nav.signup}</Link>
              </Button>
            </>
          )}
        </div>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-lg hover:bg-secondary xl:hidden"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={open ? t.nav.close : t.nav.menu}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <div className="border-t bg-white px-4 py-3 xl:hidden">
          <div className="flex flex-col gap-1">
            {nav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-sm hover:bg-secondary"
              >
                {item.label}
              </Link>
            ))}
            <Link
              href={isAuthenticated ? "/dashboard" : "/connexion"}
              onClick={() => setOpen(false)}
              className="rounded-lg px-3 py-3 text-sm hover:bg-secondary"
            >
              {isAuthenticated ? t.nav.dashboard : t.nav.login}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
