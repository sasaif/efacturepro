import Link from "next/link";
import { Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export function PremiumGate({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <Card className="border-indigo-200 bg-gradient-to-br from-indigo-50 to-white">
      <CardContent className="flex flex-col items-start gap-4 p-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-primary">
            <Lock className="h-4 w-4" />
          </span>
          <div>
            <p className="flex items-center gap-2 font-medium">
              {title}
              <Sparkles className="h-4 w-4 text-primary" />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">{description}</p>
          </div>
        </div>
        <Button asChild>
          <Link href="/pricing">Passer Premium — 12 € / mois</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
