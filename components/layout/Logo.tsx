import { FileCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
  light = false,
}: {
  className?: string;
  compact?: boolean;
  light?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-lg",
          light ? "bg-white/15 text-white" : "bg-primary text-primary-foreground"
        )}
      >
        <FileCheck className="h-4 w-4" />
      </span>
      {!compact && (
        <span className={cn("text-[15px] font-semibold tracking-tight", light && "text-white")}>
          eFacture<span className={light ? "text-indigo-200" : "text-primary"}>Pro</span>
        </span>
      )}
    </span>
  );
}
