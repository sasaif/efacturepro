import { NextResponse } from "next/server";
import { requirePremium } from "@/lib/gating";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Party } from "@/types";

export async function GET() {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("clients")
    .select("*")
    .eq("user_id", gate.profile.id)
    .order("name", { ascending: true });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ clients: data ?? [] });
}

export async function POST(request: Request) {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;

  const body = (await request.json().catch(() => ({}))) as { name?: string; party?: Party };
  const party = body.party;
  const name = (body.name || party?.name || "").trim();
  if (!name || !party) {
    return NextResponse.json({ error: "Nom et coordonnées client requis." }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("clients")
    .insert({
      user_id: gate.profile.id,
      name,
      party,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ client: data });
}
