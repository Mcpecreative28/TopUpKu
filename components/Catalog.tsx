"use client";
import { useMemo, useState } from "react";
import type { Game } from "@/lib/catalog";
import GameCard from "./GameCard";

export default function Catalog({ games, categories }: { games: Game[]; categories: string[] }) {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");
  const list = useMemo(
    () => games.filter((g) => (cat === "Semua" || g.category === cat) && g.name.toLowerCase().includes(q.trim().toLowerCase())),
    [games, q, cat],
  );
  return (
    <div>
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <label className="block text-xs font-semibold uppercase tracking-widest text-muted md:w-96">Cari game
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ketik nama game…" maxLength={40}
            className="mt-2 w-full border bg-bg px-4 py-3.5 text-base normal-case tracking-normal text-text" />
        </label>
        <div className="flex flex-wrap gap-2.5" role="group" aria-label="Filter kategori">
          {["Semua", ...categories].map((c) => (
            <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c}
              className={`border px-4 py-2.5 text-sm font-semibold ${cat === c ? "bg-accent text-onaccent" : "bg-surface hover:border-accent"}`}>{c}</button>
          ))}
        </div>
      </div>
      <p className="mt-8 text-sm text-muted" aria-live="polite">{list.length} game</p>
      <div className="mt-4 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
        {list.map((g) => <GameCard key={g.slug} game={g} />)}
      </div>
      {list.length === 0 && <p className="mt-10 border bg-surface p-8 text-center text-muted">Tidak ada game yang cocok.</p>}
    </div>
  );
}
