import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center px-4 text-center">
      <p className="text-sm font-medium text-primary">404</p>
      <h1 className="mt-2 font-display text-3xl font-semibold">Page introuvable</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Cette adresse n’existe pas. Revenez à l’accueil ou ouvrez le générateur.
      </p>
      <div className="mt-6 flex gap-2">
        <Button asChild><Link href="/">Accueil</Link></Button>
        <Button asChild variant="outline"><Link href="/generateur">Générateur</Link></Button>
      </div>
    </div>
  );
}
