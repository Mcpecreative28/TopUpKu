"use client";
import { useState } from "react";
import type { Game } from "@/lib/catalog";
import { groups, methods, quote, vouchers } from "@/lib/payments";
import PaymentPanel, { type Order } from "./PaymentPanel";

const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const H = ({ n, t }: { n: string; t: string }) => <h3 className="mb-3 font-display text-xl uppercase"><span className="mr-2 border bg-accent px-2 text-onaccent">{n}</span>{t}</h3>;

export default function OrderForm({ game }: { game: Game }) {
  const [itemId, setItemId] = useState(game.items[0].id);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [method, setMethod] = useState("qris");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<Order | null>(null);

  const item = game.items.find((i) => i.id === itemId) ?? game.items[0];
  const q = quote(item.price, method, applied)!;
  const fieldOk = (k: string) => { const f = game.fields.find((x) => x.key === k)!; const v = (vals[k] ?? "").trim(); return f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v); };
  const valid = game.fields.every((f) => fieldOk(f.key)) && !q.voucherError;
  const itemGroups = [...new Set(game.items.map((i) => i.group))];
  const cls = "mt-2 w-full border bg-bg px-4 py-3 text-base text-text";

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: game.slug, itemId, fields: vals, payment: method, voucher: applied || undefined, idempotencyKey: crypto.randomUUID() }),
      });
      const data = await r.json();
      if (!r.ok) setErr(data.error ?? "Gagal membuat pesanan"); else setOrder(data as Order);
    } catch { setErr("Koneksi bermasalah"); }
    setBusy(false);
  }

  if (order) return <PaymentPanel order={order} onReset={() => setOrder(null)} />;

  return (
    <form onSubmit={submit} className="space-y-8">
      <section>
        <H n="1" t="Data akun" />
        <div className="grid gap-4 sm:grid-cols-2">
          {game.fields.map((f) => (
            <label key={f.key} className="block text-xs font-bold uppercase tracking-widest text-muted">{f.label}
              {f.options ? (
                <select value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} className={cls}>
                  <option value="">Pilih…</option>{f.options.map((o) => <option key={o}>{o}</option>)}
                </select>
              ) : (
                <input value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} maxLength={40} placeholder={f.placeholder} className={cls} aria-invalid={!!vals[f.key] && !fieldOk(f.key)} />
              )}
              {!!vals[f.key] && !fieldOk(f.key) && <span className="mt-1 block normal-case tracking-normal text-danger">Format {f.label} belum sesuai</span>}
            </label>
          ))}
        </div>
      </section>

      <section>
        <H n="2" t="Pilih nominal" />
        {itemGroups.map((g) => (
          <fieldset key={g} className="mb-4">
            <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">{g}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {game.items.filter((i) => i.group === g).map((i) => (
                <label key={i.id} className="cursor-pointer border bg-bg px-3 py-3 text-sm has-[:checked]:bg-accent has-[:checked]:text-onaccent has-[:checked]:shadow-nbs">
                  <input type="radio" name="item" className="sr-only" checked={itemId === i.id} onChange={() => setItemId(i.id)} />
                  <span className="block font-bold">{i.label}{i.bonus > 0 && <b className="ml-1">+{i.bonus}</b>}</span>
                  <span>{rp(i.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <section>
        <H n="3" t="Voucher diskon" />
        <div className="flex gap-2">
          <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} placeholder="Masukkan kode" className="w-full border bg-bg px-4 py-3 text-base text-text" aria-label="Kode voucher" />
          <button type="button" onClick={() => setApplied(code.trim())} className="border bg-surface px-5 font-display uppercase">Pakai</button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {vouchers.map((v) => (
            <button type="button" key={v.code} title={v.desc} onClick={() => { setCode(v.code); setApplied(v.code); }} className="border bg-surface2 px-3 py-1 text-xs font-bold">{v.code}</button>
          ))}
        </div>
        {applied && <p className={`mt-2 text-sm font-bold ${q.voucherError ? "text-danger" : "text-success"}`}>{q.voucherError || `${applied} terpasang: ${vouchers.find((v) => v.code === applied.toUpperCase())?.desc}`}</p>}
      </section>

      <section>
        <H n="4" t="Metode pembayaran" />
        {groups.map((g) => (
          <fieldset key={g} className="mb-4">
            <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">{g}</legend>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {methods.filter((m) => m.group === g).map((m) => (
                <label key={m.id} className="cursor-pointer border bg-bg px-3 py-3 text-sm has-[:checked]:bg-accent has-[:checked]:text-onaccent has-[:checked]:shadow-nbs">
                  <input type="radio" name="method" className="sr-only" checked={method === m.id} onChange={() => setMethod(m.id)} />
                  <span className="block font-bold">{m.name}</span>
                  <span className="text-xs">{m.pct ? `${m.pct}%` : rp(m.flat ?? 0)} admin</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      </section>

      <dl className="space-y-1 border bg-bg p-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rp(q.subtotal)}</dd></div>
        {q.discount > 0 && <div className="flex justify-between text-success"><dt>Diskon</dt><dd>−{rp(q.discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-muted">Biaya layanan</dt><dd>{q.fee === 0 ? "Gratis" : rp(q.fee)}</dd></div>
        <div className="flex items-end justify-between border-t pt-2"><dt className="font-bold">Total</dt><dd className="font-display text-3xl">{rp(q.total)}</dd></div>
      </dl>
      <button disabled={busy || !valid} className="w-full border bg-accent py-4 font-display text-2xl uppercase text-onaccent disabled:opacity-40">{busy ? "Memproses…" : "Bayar sekarang"}</button>
      {err && <p role="alert" className="font-bold text-danger">{err}</p>}
    </form>
  );
}
