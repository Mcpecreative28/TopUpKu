import { NextResponse } from "next/server";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { getGame } from "@/lib/catalog";
import { methods, quote } from "@/lib/payment";

const schema = z.object({
  gameSlug: z.string().max(60),
  itemId: z.string().max(70),
  fields: z.record(z.string(), z.string().max(40)),
  payment: z.string().max(20),
  voucher: z.string().max(20).optional(),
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
  return h.n > 15;
}
const mask = (v: string) => (v.length > 4 ? v.slice(0, 2) + "•".repeat(v.length - 4) + v.slice(-2) : "••••");
const digits = (n: number) => Array.from({ length: n }, () => randomInt(10)).join("");

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  if (!req.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 415 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { gameSlug, itemId, fields, payment, qty } = parsed.data;
  const code = parsed.data.voucher?.trim().toUpperCase() || undefined;

  const game = getGame(gameSlug);
  const item = game?.items.find((i) => i.id === itemId);
  const method = methods.find((m) => m.id === payment);
  if (!game || !game.ready || !item) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });
  if (!method) return NextResponse.json({ error: "Metode pembayaran tidak valid" }, { status: 400 });

  const acc: string[] = [];
  for (const f of game.fields) {
    const v = (fields[f.key] ?? "").trim();
    const ok = f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v);
    if (!ok) return NextResponse.json({ error: `${f.label} tidak valid` }, { status: 400 });
    acc.push(f.options ? v : mask(v));
  }

  // Harga, diskon, dan biaya admin dihitung ulang di server; client tidak dipercaya.
  const q = quote(item.price * qty, method.id, code);
  if (q.error) return NextResponse.json({ error: q.error }, { status: 400 });

  const invoice = `INV-${Date.now().toString(36).toUpperCase()}`;
  const instruction =
    method.group === "QRIS" ? { kind: "qr", label: "Scan QRIS (dummy)", value: invoice }
    : method.group === "E-Wallet" ? { kind: "app", label: `Buka aplikasi ${method.label}`, value: method.label }
    : method.group === "Virtual Account" ? { kind: "va", label: `Nomor ${method.label}`, value: `${method.prefix}${digits(11)}` }
    : { kind: "code", label: `Kode bayar ${method.label}`, value: digits(12) };

  // TODO: simpan order (Prisma) dengan unique(idempotencyKey).
  return NextResponse.json({
    invoice, status: "PENDING", expiresAt: Date.now() + 15 * 60_000,
    account: acc.join(" / "), item: item.label, gameName: game.name,
    method: method.label, voucher: code ?? null, breakdown: q, instruction,
    note: "Mock payment: semua data dummy, tidak ada transaksi nyata.",
  }, { status: 201 });
}
