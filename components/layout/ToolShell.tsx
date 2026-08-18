import { AdSlot } from "@/components/ads/AdSlot";
import { cn } from "@/lib/utils";

/**
 * Grille Free : pub haute, contenu, sidebar (desktop), pub basse.
 * Premium : contenu plein largeur, aucune pub.
 */
export function ToolShell({
  showAds,
  children,
  afterContent,
}: {
  showAds: boolean;
  children: React.ReactNode;
  afterContent?: React.ReactNode;
}) {
  return (
    <div>
      {showAds && (
        <div className="border-b bg-white">
          <div className="mx-auto max-w-6xl px-4 py-3">
            <AdSlot placement="top" />
          </div>
        </div>
      )}

      <div
        className={cn(
          "mx-auto px-4 py-10 sm:py-12",
          showAds ? "max-w-6xl lg:grid lg:grid-cols-[minmax(0,1fr)_260px] lg:gap-10" : "max-w-6xl"
        )}
      >
        <div className="min-w-0">{children}</div>
        {showAds && (
          <aside className="mt-8 hidden lg:block">
            <div className="sticky top-24 space-y-4">
              <AdSlot placement="sidebar" />
            </div>
          </aside>
        )}
      </div>

      {afterContent}

      {showAds && (
        <div className="border-t bg-white">
          <div className="mx-auto max-w-6xl space-y-4 px-4 py-4">
            <AdSlot placement="bottom" />
            <div className="lg:hidden">
              <AdSlot placement="sidebar" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
