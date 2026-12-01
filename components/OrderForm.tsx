"use client";
import { useState } from "react";
import type { Game } from "@/lib/catalog";

type Result = { invoice: string; total: number; status: string; note: string; account: string; payment: string };
const methods = ["QRIS", "GoPay", "DANA", "OVO", "BCA VA", "Alfamart"];

export default function OrderForm({ game }: { game: Game }) {
  const [itemId, setItemId] = useState(game.items[0].id);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [payment, setPayment] = useState(methods[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const item = game.items.find((i) => i.id === itemId) ?? game.items[0];
  const fieldOk = (k: string) => { const f = game.fields.find((x) => x.key === k)!; const v = (vals[k] ?? "").trim(); return f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v); };
  const valid = game.fields.every((f) => fieldOk(f.key));
  const groups = [...new Set(game.items.map((i) => i.group))];

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch("/api/order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: game.slug, itemId, fields: vals, payment, qty: 1, idempotencyKey: crypto.randomUUID() }),
      });
      const data = await r.json();
      if (!r.ok) setErr(data.error ?? "Gagal membuat pesanan"); else setRes(data as Result);
    } catch { setErr("Koneksi bermasalah"); }
    setBusy(false);
  }

  const cls = "mt-2 w-full border bg-bg px-4 py-3 text-base text-text";
  return (
    <form onSubmit={submit} className="space-y-6">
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
      {groups.map((g) => (
        <fieldset key={g} className="space-y-2">
          <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">{g}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {game.items.filter((i) => i.group === g).map((i) => (
              <label key={i.id} className="cursor-pointer border bg-bg px-3 py-3 text-sm has-[:checked]:border-accent has-[:checked]:bg-surface2">
                <input type="radio" name="item" className="sr-only" checked={itemId === i.id} onChange={() => setItemId(i.id)} />
                <span className="block font-semibold">{i.label}{i.bonus > 0 && <b className="ml-1 text-success">+{i.bonus}</b>}</span>
                <span className="text-muted">Rp{i.price.toLocaleString("id-ID")}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <label className="block text-xs font-bold uppercase tracking-widest text-muted">Metode pembayaran (simulasi)
        <select value={payment} onChange={(e) => setPayment(e.target.value)} className={cls}>{methods.map((m) => <option key={m}>{m}</option>)}</select>
      </label>
      <div className="flex items-end justify-between border-t pt-4">
        <span className="text-sm text-muted">{item.label}</span>
        <span className="font-display text-4xl">Rp{item.price.toLocaleString("id-ID")}</span>
      </div>
      <button disabled={busy || !valid} className="w-full bg-accent py-4 font-display text-2xl uppercase tracking-wide text-onaccent disabled:opacity-40">{busy ? "Memproses…" : "Beli sekarang"}</button>
      {err && <p role="alert" className="text-danger">{err}</p>}
      {res && <p className="border border-accent p-4"><b>{res.invoice}</b> · {res.status} · Rp{res.total.toLocaleString("id-ID")}<br />{res.account} · {res.payment}<br /><span className="text-muted">{res.note}</span></p>}
    </form>
  );
}
