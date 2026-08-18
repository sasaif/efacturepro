import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { ValidationResult } from "@/types";
import { cn } from "@/lib/utils";

export function ResultCard({ result }: { result: ValidationResult }) {
  return (
    <Card className={cn(result.valid ? "border-emerald-200" : "border-red-200")}>
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          {result.valid ? (
            <CheckCircle2 className="h-5 w-5 text-success" />
          ) : (
            <AlertCircle className="h-5 w-5 text-destructive" />
          )}
          {result.valid ? "Document conforme" : "Anomalies détectées"}
        </CardTitle>
        <div className="flex gap-2">
          {result.flavor && <Badge variant="secondary">{result.flavor}</Badge>}
          {result.level && <Badge variant="premium">{result.level}</Badge>}
        </div>
      </CardHeader>
      <CardContent className="space-y-2">
        {result.issues.length === 0 && (
          <p className="text-sm text-success">Aucune erreur structurelle. Le XML Factur-X est valide.</p>
        )}
        {result.issues.map((issue, i) => (
          <div
            key={`${issue.message}-${i}`}
            className="flex items-start gap-2 rounded-lg border bg-secondary/40 px-3 py-2 text-sm"
          >
            {issue.level === "error" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 text-destructive" />
            ) : issue.level === "warning" ? (
              <AlertCircle className="mt-0.5 h-4 w-4 text-amber-500" />
            ) : (
              <Info className="mt-0.5 h-4 w-4 text-primary" />
            )}
            <div>
              <p>{issue.message}</p>
              {(issue.code || issue.path) && (
                <p className="text-xs text-muted-foreground">
                  {[issue.code, issue.path].filter(Boolean).join(" · ")}
                </p>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
