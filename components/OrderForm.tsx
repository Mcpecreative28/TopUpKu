"use client";
import { useState } from "react";
import type { Game } from "@/lib/catalog";

type Result = { invoice: string; total: number; status: string; note: string };

export default function OrderForm({ game }: { game: Game }) {
  const [itemId, setItemId] = useState(game.items[0].id);
  const [userId, setUserId] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const item = game.items.find((i) => i.id === itemId) ?? game.items[0];
  const valid = /^[0-9A-Za-z_-]{4,24}$/.test(userId);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!valid) return;
    setBusy(true); setErr(""); setRes(null);
    try {
      const r = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: game.slug, itemId, userId, qty: 1, idempotencyKey: crypto.randomUUID() }),
      });
      const data = await r.json();
      if (!r.ok) setErr(data.error ?? "Gagal membuat pesanan"); else setRes(data as Result);
    } catch { setErr("Koneksi bermasalah"); }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <label className="block text-xs font-bold uppercase tracking-widest text-muted">{game.idLabel}
        <input value={userId} onChange={(e) => setUserId(e.target.value)} maxLength={24} aria-invalid={userId !== "" && !valid}
          className="mt-2 w-full border bg-bg px-4 py-3 text-lg text-text" placeholder="Contoh: 12345678" />
        {userId !== "" && !valid && <span className="mt-1 block normal-case tracking-normal text-danger">4–24 karakter: huruf, angka, _ atau -</span>}
      </label>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-xs font-bold uppercase tracking-widest text-muted">Nominal</legend>
        {game.items.map((i) => (
          <label key={i.id} className="flex cursor-pointer items-center justify-between border bg-bg px-4 py-3 has-[:checked]:border-accent has-[:checked]:bg-surface2">
            <span><input type="radio" name="item" className="mr-3 accent-[var(--accent)]" checked={itemId === i.id} onChange={() => setItemId(i.id)} />
              {i.label}{i.bonus > 0 && <b className="ml-2 text-xs text-success">+{i.bonus} bonus</b>}</span>
            <span className="text-right font-semibold">Rp{i.price.toLocaleString("id-ID")}<small className="block text-xs font-normal text-muted">stok {i.stock}</small></span>
          </label>
        ))}
      </fieldset>
      <div className="flex items-end justify-between border-t pt-4">
        <span className="text-xs font-bold uppercase tracking-widest text-muted">Total</span>
        <span className="font-display text-4xl">Rp{item.price.toLocaleString("id-ID")}</span>
      </div>
      <button disabled={busy || !valid} className="w-full bg-accent py-4 font-display text-2xl uppercase tracking-wide text-onaccent disabled:opacity-40">
        {busy ? "Memproses…" : "Beli sekarang"}
      </button>
      {err && <p role="alert" className="text-danger">{err}</p>}
      {res && <p className="border border-accent p-4"><b>{res.invoice}</b> · {res.status} · Rp{res.total.toLocaleString("id-ID")}<br /><span className="text-muted">{res.note}</span></p>}
    </form>
  );
}
