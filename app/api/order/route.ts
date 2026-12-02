import { NextResponse } from "next/server";
import { z } from "zod";
import { getGame } from "@/lib/catalog";
import { quote } from "@/lib/payments";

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

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (limited(ip)) return NextResponse.json({ error: "Terlalu banyak permintaan" }, { status: 429 });
  if (!req.headers.get("content-type")?.includes("application/json")) return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 415 });
  let body: unknown;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Permintaan tidak valid" }, { status: 400 }); }

  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Data tidak valid" }, { status: 400 });
  const { gameSlug, itemId, fields, payment, voucher, idempotencyKey } = parsed.data;

  const game = getGame(gameSlug);
  const item = game?.items.find((i) => i.id === itemId);
  if (!game || !game.ready || !item) return NextResponse.json({ error: "Produk tidak ditemukan" }, { status: 404 });

  const acc: string[] = [];
  for (const f of game.fields) {
    const v = (fields[f.key] ?? "").trim();
    const ok = f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v);
    if (!ok) return NextResponse.json({ error: `${f.label} tidak valid` }, { status: 400 });
    acc.push(f.options ? v : mask(v));
  }

  // Harga, diskon, dan biaya selalu dihitung di server; client tidak pernah mengirim nominal.
  const q = quote(item.price, payment, voucher);
  if (!q) return NextResponse.json({ error: "Metode pembayaran tidak valid" }, { status: 400 });
  if (q.voucherError) return NextResponse.json({ error: q.voucherError }, { status: 400 });

  const m = q.method;
  const instruction = m.group === "QRIS" ? { kind: "qris", value: idempotencyKey }
    : m.group === "Virtual Account" ? { kind: "va", value: (vaPrefix[m.id] ?? "88") + digits(11) }
    : m.group === "Minimarket" ? { kind: "code", value: digits(12) }
    : { kind: "app", value: m.name };

  // TODO: simpan order (Prisma) dengan unique(idempotencyKey).
  return NextResponse.json({
    invoice: `INV-${Date.now().toString(36).toUpperCase()}`,
    status: "PENDING",
    account: acc.join(" / "),
    item: item.label,
    method: { id: m.id, name: m.name, group: m.group },
    subtotal: q.subtotal, discount: q.discount, fee: q.fee, total: q.total,
    expiresInSec: 900,
    instruction,
    note: "Simulasi: tidak ada uang asli, kode di atas tidak berlaku di bank/aplikasi mana pun.",
  }, { status: 201 });
}
