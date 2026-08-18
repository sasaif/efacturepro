import { NextResponse } from "next/server";
import { getUserProfile } from "@/lib/supabase/server";
import { isPremiumProfile } from "@/lib/facturx/profiles";
import type { Entitlements, FacturxProfile } from "@/types";

export async function requireProfile() {
  const profile = await getUserProfile();
  return profile;
}

export async function requirePremium(): Promise<
  | { ok: true; profile: NonNullable<Awaited<ReturnType<typeof getUserProfile>>> }
  | { ok: false; response: NextResponse }
> {
  const profile = await getUserProfile();
  if (!profile) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Authentification requise." }, { status: 401 }),
    };
  }
  if (!profile.entitlements.isPremium) {
    return {
      ok: false,
      response: NextResponse.json({ error: "Réservé aux abonnés Premium." }, { status: 403 }),
    };
  }
  return { ok: true, profile };
}

export function assertProfileAllowed(entitlements: Entitlements, profile: FacturxProfile) {
  if (isPremiumProfile(profile) && !entitlements.isPremium) {
    return NextResponse.json({ error: "Le profil Extended est réservé à Premium." }, { status: 403 });
  }
  return null;
}
