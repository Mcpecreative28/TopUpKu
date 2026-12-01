import { NextResponse } from "next/server";
import { z } from "zod";
import { getGame } from "@/lib/catalog";

const schema = z.object({
  gameSlug: z.string().max(60),
  itemId: z.string().max(70),
  fields: z.record(z.string(), z.string().max(40)),
  payment: z.enum(["QRIS", "GoPay", "DANA", "OVO", "BCA VA", "Alfamart"]),
  qty: z.number().int().min(1).max(10),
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

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  if (!req.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 415 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { gameSlug, itemId, fields, payment, qty, idempotencyKey } = parsed.data;

  const game = getGame(gameSlug);
  const item = game?.items.find((i) => i.id === itemId);
  if (!game || !game.ready || !item) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  // Validasi data akun sesuai definisi field game (hanya key yang dikenal yang diterima).
  const acc: string[] = [];
  for (const f of game.fields) {
    const v = (fields[f.key] ?? "").trim();
    const ok = f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v);
    if (!ok) return NextResponse.json({ error: `${f.label} tidak valid` }, { status: 400 });
    acc.push(f.options ? v : mask(v));
  }

  // Harga selalu dihitung di server; client tidak pernah mengirim harga.
  const total = item.price * qty;
  // TODO: simpan order (Prisma) dengan unique(idempotencyKey).
  return NextResponse.json({
    invoice: `INV-${Date.now().toString(36).toUpperCase()}`,
    status: "PENDING",
    account: acc.join(" / "),
    item: item.label,
    payment,
    total,
    note: "Mock payment: data dan harga hanya dummy, tidak ada transaksi nyata.",
  }, { status: 201 });
}
