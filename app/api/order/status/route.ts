import { NextResponse } from "next/server";
import { z } from "zod";
import { hasSupabase, serverClient } from "@/lib/supabase-server";

const schema = z.object({ invoice: z.string().max(30), status: z.enum(["PAID", "PROCESSING", "SUCCESS", "FAILED", "EXPIRED"]) });

// Sinkron status simulasi ke database. RLS memastikan hanya pesanan milik sendiri yang berubah.
export async function POST(req: Request) {
  if (!hasSupabase) return new NextResponse(null, { status: 204 });
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const sb = await serverClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return new NextResponse(null, { status: 204 });
  await sb.from("orders").update({ status: parsed.data.status }).eq("invoice", parsed.data.invoice).eq("user_id", user.id);
  return NextResponse.json({ ok: true });
}
