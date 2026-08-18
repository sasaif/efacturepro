"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient, hasSupabaseConfig } from "@/lib/supabase/client";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!hasSupabaseConfig()) {
      toast.error("Supabase n’est pas configuré. Renseignez le fichier .env.local.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: fullName },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`,
          },
        });
        if (error) throw error;
        toast.success("Compte créé. Vérifiez votre e-mail si la confirmation est activée.");
        router.push(next);
        router.refresh();
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        toast.success("Connexion réussie.");
        router.push(next);
        router.refresh();
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Authentification impossible.");
    } finally {
      setBusy(false);
    }
  }

  if (!hasSupabaseConfig()) {
    return (
      <div className="mt-8 space-y-4 rounded-2xl border bg-amber-50/80 p-5 text-sm leading-7 text-amber-950">
        <p className="font-medium">Supabase n’est pas encore branché.</p>
        <ol className="list-decimal space-y-2 pl-5">
          <li>
            Créez un projet sur{" "}
            <a className="underline" href="https://supabase.com/dashboard" target="_blank" rel="noreferrer">
              supabase.com/dashboard
            </a>
          </li>
          <li>
            Project Settings → API : copiez <strong>Project URL</strong> et <strong>anon public</strong>
          </li>
          <li>
            Collez-les dans <code className="rounded bg-white px-1">.env.local</code> :
          </li>
        </ol>
        <pre className="overflow-x-auto rounded-xl bg-slate-950 p-3 text-xs text-slate-100">
{`NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOi...`}
        </pre>
        <p>
          Puis exécutez <code className="rounded bg-white px-1">supabase/schema.sql</code> dans l’éditeur SQL, et{" "}
          <strong>redémarrez</strong> <code className="rounded bg-white px-1">npm run dev</code>.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 space-y-4">
      {mode === "signup" && (
        <div className="space-y-1.5">
          <Label>Nom</Label>
          <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        </div>
      )}
      <div className="space-y-1.5">
        <Label>E-mail</Label>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className="space-y-1.5">
        <Label>Mot de passe</Label>
        <Input type="password" minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} required />
      </div>
      <Button className="w-full" disabled={busy}>
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        {mode === "signup" ? "Créer mon compte" : "Se connecter"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        {mode === "signup" ? (
          <>Déjà inscrit ? <Link className="text-primary" href="/connexion">Connexion</Link></>
        ) : (
          <>Pas encore de compte ? <Link className="text-primary" href="/inscription">Inscription</Link></>
        )}
      </p>
    </form>
  );
}
