import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/AuthForm";

export const metadata: Metadata = { title: "Connexion" };

export default function LoginPage() {
  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="font-display text-3xl font-semibold">Connexion</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Accédez à votre espace Premium : historique, profil entreprise et facturation.
      </p>
      <Suspense>
        <AuthForm mode="login" />
      </Suspense>
    </div>
  );
}
