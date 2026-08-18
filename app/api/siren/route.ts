import { NextResponse } from "next/server";
import { searchSirene } from "@/lib/insee/client";

export async function GET(request: Request) {
  const q = new URL(request.url).searchParams.get("q")?.trim() ?? "";
  if (q.length < 3) {
    return NextResponse.json({ results: [] });
  }

  const payload = await searchSirene(q);
  const status = payload.error?.code === "UPSTREAM" ? 502 : 200;
  return NextResponse.json(payload, { status });
}
