import { NextResponse } from "next/server";
import { hasSupabase, serverClient } from "@/lib/supabase-server";

// Tujuan redirect OAuth (Google/GitHub): menukar kode menjadi sesi (cookie httpOnly) lalu ke /akun.
export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get("code");
  if (hasSupabase && code) {
    const sb = await serverClient();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL("/akun", url.origin));
  }
  return NextResponse.redirect(new URL("/masuk?error=1", url.origin));
}
