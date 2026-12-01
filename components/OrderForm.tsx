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

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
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
    <form onSubmit={submit} className="mt-8 max-w-md space-y-5">
      <label className="block text-sm uppercase tracking-widest text-steel">{game.idLabel}
        <input value={userId} onChange={(e) => setUserId(e.target.value)} required minLength={4} maxLength={24}
          className="mt-2 w-full border border-steel/40 bg-transparent px-4 py-3 text-bone" />
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm uppercase tracking-widest text-steel">Nominal</legend>
        {game.items.map((i) => (
          <label key={i.id} className="flex cursor-pointer justify-between border border-steel/40 px-4 py-3 has-[:checked]:border-volt">
            <span><input type="radio" name="item" className="mr-3" checked={itemId === i.id} onChange={() => setItemId(i.id)} />{i.label}</span>
            <span>Rp{i.price.toLocaleString("id-ID")}</span>
          </label>
        ))}
      </fieldset>
      <button disabled={busy} className="w-full bg-volt py-4 font-display text-xl uppercase tracking-wide text-ink disabled:opacity-50">
        {busy ? "Memproses…" : "Beli Sekarang"}
      </button>
      {err && <p role="alert" className="text-orange-400">{err}</p>}
      {res && <p className="border border-volt p-4">{res.invoice} · {res.status} · Rp{res.total.toLocaleString("id-ID")}<br /><span className="text-steel">{res.note}</span></p>}
    </form>
  );
}
