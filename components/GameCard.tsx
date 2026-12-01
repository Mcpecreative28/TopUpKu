"use client";
import { useState } from "react";
import Link from "next/link";
import type { Game } from "@/lib/catalog";

const tints: Record<string, string> = {
  "mobile-legends": "linear-gradient(160deg,#1d4ed8,#22e5ff)",
  "free-fire": "linear-gradient(160deg,#f97316,#ff2d95)",
  "pubg-mobile": "linear-gradient(160deg,#65a30d,#b6ff3b)",
};

// Thumbnail dibaca dari /public/games/<slug>.jpg. Jika belum ada, tampil gradien + inisial.
export default function GameCard({ game }: { game: Game }) {
  const [ok, setOk] = useState(true);
  const min = Math.min(...game.items.map((i) => i.price));
  return (
    <Link href={`/game/${game.slug}`} className="glass glass-hover group block overflow-hidden rounded-3xl">
      <div className="relative aspect-[4/5] overflow-hidden" style={{ background: tints[game.slug] ?? tints["mobile-legends"] }}>
        <span className="absolute inset-0 grid place-items-center font-display text-9xl text-white/30">{game.name.slice(0, 2)}</span>
        {ok && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={`/games/${game.slug}.jpg`} alt={`Thumbnail ${game.name}`} onError={() => setOk(false)}
            className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110" />
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 to-transparent" />
        <span className="glass absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-wider">{game.category}</span>
      </div>
      <div className="flex items-end justify-between p-5">
        <div>
          <p className="font-display text-3xl uppercase leading-none">{game.name}</p>
          <p className="mt-2 text-sm text-white/70">mulai Rp{min.toLocaleString("id-ID")}</p>
        </div>
        <span className="btn-neon rounded-full px-4 py-2 text-sm">Top up</span>
      </div>
    </Link>
  );
}
