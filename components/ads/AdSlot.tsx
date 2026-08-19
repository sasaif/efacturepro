"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { getMessages } from "@/lib/i18n";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

export type AdPlacement = "top" | "bottom" | "sidebar" | "result" | "article";

const SLOT_ENV: Record<AdPlacement, string | undefined> = {
  top: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
  bottom: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
  sidebar: process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR,
  result: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
  article: process.env.NEXT_PUBLIC_ADSENSE_SLOT_BANNER,
};

const SIZES: Record<AdPlacement, string> = {
  top: "min-h-[90px]",
  bottom: "min-h-[90px]",
  sidebar: "min-h-[250px]",
  result: "min-h-[90px]",
  article: "min-h-[120px]",
};

/** Emplacement AdSense — uniquement rendu si le parent décide d’afficher les pubs (Free). */
export function AdSlot({
  placement = "top",
  slot,
  className,
  format = "auto",
}: {
  placement?: AdPlacement;
  slot?: string;
  className?: string;
  format?: string;
}) {
  const t = getMessages();
  const client = process.env.NEXT_PUBLIC_ADSENSE_CLIENT;
  const resolvedSlot = slot || SLOT_ENV[placement];

  useEffect(() => {
    if (!client || !resolvedSlot) return;
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
    } catch {
      // AdSense peut throw si le script n’est pas encore prêt.
    }
  }, [client, resolvedSlot]);

  if (client && resolvedSlot) {
    return (
      <ins
        className={cn("adsbygoogle block", SIZES[placement], className)}
        style={{ display: "block" }}
        data-ad-client={client}
        data-ad-slot={resolvedSlot}
        data-ad-format={format}
        data-full-width-responsive="true"
      />
    );
  }

  // Client ID only = Auto ads (script dans layout). Pas de faux encadré.
  if (client) return null;

  return (
    <aside
      aria-label={t.ads.label}
      className={cn(
        "flex items-center justify-center rounded-xl border border-dashed border-indigo-200/80 bg-indigo-50/30 px-4 text-center",
        SIZES[placement],
        className
      )}
    >
      <div>
        <p className="text-[11px] font-medium uppercase tracking-wider text-indigo-500">{t.ads.label}</p>
        <p className="mt-1 text-xs text-muted-foreground">{t.ads.hint}</p>
      </div>
    </aside>
  );
}
