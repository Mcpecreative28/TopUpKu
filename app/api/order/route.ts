import { NextResponse } from "next/server";
import { z } from "zod";
import { getGame } from "@/lib/catalog";
import { quote } from "@/lib/payments";
import { hasSupabase, serverClient } from "@/lib/supabase-server";

const schema = z.object({
  gameSlug: z.string().max(60),
  itemId: z.string().max(70),
  fields: z.record(z.string(), z.string().max(40)),
  payment: z.string().max(20),
  voucher: z.string().max(20).optional(),
  idempotencyKey: z.string().uuid(),
});

// Rate limit in-memory (sementara). Produksi: Redis/Upstash karena serverless tidak berbagi memori.
const hits = new Map<string, { n: number; reset: number }>();
function limited(ip: string) {
  const now = Date.now();
  const h = hits.get(ip);
  if (!h || h.reset < now) { hits.set(ip, { n: 1, reset: now + 60_000 }); return false; }
  h.n += 1;
  return h.n > 10;
}
const mask = (v: string) => (v.length > 4 ? v.slice(0, 2) + "•".repeat(v.length - 4) + v.slice(-2) : "••••");
const digits = (n: number) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b % 10).join("");
const vaPrefix: Record<string, string> = { bca: "39001", bni: "8808", bri: "26215", mandiri: "88908", permata: "8625" };
const err = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return err("Terlalu banyak permintaan", 429);
  if (!req.headers.get("content-type")?.includes("application/json")) return err("Permintaan tidak valid", 415);
  let body: unknown;
  try { body = await req.json(); } catch { return err("Permintaan tidak valid", 400); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return err("Data tidak valid", 400);
  const { gameSlug, itemId, fields, payment, voucher, idempotencyKey } = parsed.data;

  const game = getGame(gameSlug);
  const item = game?.items.find((i) => i.id === itemId);
  if (!game || !game.ready || !item) return err("Produk tidak ditemukan", 404);

  const acc: string[] = [];
  for (const f of game.fields) {
    const v = (fields[f.key] ?? "").trim();
    const ok = f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v);
    if (!ok) return err(`${f.label} tidak valid`, 400);
    acc.push(f.options ? v : mask(v));
  }

  // Harga, diskon, dan biaya selalu dihitung di server.
  const code = voucher?.trim().toUpperCase() || undefined;
  const q = quote(item.price, payment, code);
  if (!q) return err("Metode pembayaran tidak valid", 400);
  if (q.voucherError) return err(q.voucherError, 400);

  const sb = hasSupabase ? await serverClient() : null;
  const user = sb ? (await sb.auth.getUser()).data.user : null;
  if (code && !user) return err("Masuk dulu untuk memakai voucher", 401);

  const m = q.method;
  const invoice = `INV-${Date.now().toString(36).toUpperCase()}`;

  if (sb && user) {
    // Voucher: 1x per akun per kode. Dicatat dulu; unique(user_id, code) di database menjaga dari balapan request.
    if (code) {
      const { error } = await sb.from("voucher_redemptions").insert({ user_id: user.id, code });
      if (error) return err(error.code === "23505" ? `Voucher ${code} sudah pernah kamu pakai (1x per akun)` : "Gagal memproses voucher", error.code === "23505" ? 409 : 500);
    }
    const { data: row, error } = await sb.from("orders").insert({
      user_id: user.id, invoice, game_slug: game.slug, game_name: game.name, item_label: item.label, account: acc.join(" / "),
      method: m.name, subtotal: q.subtotal, discount: q.discount, fee: q.fee, total: q.total, voucher_code: code ?? null, idempotency_key: idempotencyKey,
    }).select("id").single();
    if (error) {
      if (code) await sb.from("voucher_redemptions").delete().eq("user_id", user.id).eq("code", code);
      return err(error.code === "23505" ? "Pesanan ini sudah dibuat" : "Gagal menyimpan pesanan", error.code === "23505" ? 409 : 500);
    }
    if (code && row) await sb.from("voucher_redemptions").update({ order_id: row.id }).eq("user_id", user.id).eq("code", code);
  }

  const instruction = m.group === "QRIS" ? { kind: "qris", value: idempotencyKey }
    : m.group === "Virtual Account" ? { kind: "va", value: (vaPrefix[m.id] ?? "88") + digits(11) }
    : m.group === "Minimarket" ? { kind: "code", value: digits(12) }
    : { kind: "app", value: m.name };

  return NextResponse.json({
    invoice, status: "PENDING", account: acc.join(" / "), item: item.label,
    method: { id: m.id, name: m.name, group: m.group },
    subtotal: q.subtotal, discount: q.discount, fee: q.fee, total: q.total, expiresInSec: 900, instruction,
    saved: !!user,
    note: user ? "Simulasi: pesanan tersimpan di akunmu, tidak ada uang asli." : "Simulasi: masuk ke akun agar pesanan tersimpan dan voucher bisa dipakai.",
  }, { status: 201 });
}
