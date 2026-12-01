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
    <form onSubmit={submit} className="space-y-6">
      <label className="block text-sm font-semibold uppercase tracking-widest text-white/70">{game.idLabel}
        <input value={userId} onChange={(e) => setUserId(e.target.value)} required minLength={4} maxLength={24}
          className="mt-2 w-full rounded-2xl border border-white/20 bg-white/10 px-5 py-4 text-lg text-white placeholder-white/40" placeholder="Contoh: 12345678" />
      </label>
      <fieldset className="space-y-3">
        <legend className="mb-1 text-sm font-semibold uppercase tracking-widest text-white/70">Nominal</legend>
        {game.items.map((i) => (
          <label key={i.id} className="flex cursor-pointer items-center justify-between rounded-2xl border border-white/20 bg-white/5 px-5 py-4 transition has-[:checked]:border-cyan-300 has-[:checked]:bg-white/15 has-[:checked]:shadow-[0_0_30px_rgba(34,229,255,.35)]">
            <span><input type="radio" name="item" className="mr-3 accent-cyan-300" checked={itemId === i.id} onChange={() => setItemId(i.id)} />{i.label}</span>
            <span className="font-semibold">Rp{i.price.toLocaleString("id-ID")}</span>
          </label>
        ))}
      </fieldset>
      <button disabled={busy} className="btn-neon w-full rounded-full py-4 font-display text-2xl uppercase tracking-wide disabled:opacity-50">
        {busy ? "Memproses…" : "Beli sekarang"}
      </button>
      {err && <p role="alert" className="text-orange-300">{err}</p>}
      {res && <p className="glass rounded-2xl p-4">{res.invoice} · {res.status} · Rp{res.total.toLocaleString("id-ID")}<br /><span className="text-white/60">{res.note}</span></p>}
    </form>
  );
}
