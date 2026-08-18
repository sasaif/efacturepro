import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

type Tone = "info" | "warning";

/** Bandeau légal visible — simulation indicative, jamais un conseil fiscal. */
export function Disclaimer({
  children,
  tone = "info",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <aside
      role="note"
      className={cn(
        "flex gap-3 rounded-xl border px-4 py-3 text-sm leading-6",
        tone === "warning"
          ? "border-amber-200 bg-amber-50/80 text-amber-950"
          : "border-slate-200 bg-slate-50 text-slate-700",
        className
      )}
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 opacity-70" aria-hidden />
      <p>{children}</p>
    </aside>
  );
}
