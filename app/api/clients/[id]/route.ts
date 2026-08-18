import { NextResponse } from "next/server";
import { requirePremium } from "@/lib/gating";
import { createAdminClient } from "@/lib/supabase/admin";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const gate = await requirePremium();
  if (!gate.ok) return gate.response;
  const { id } = await params;

  const supabase = createAdminClient();
  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", id)
    .eq("user_id", gate.profile.id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
