import Link from "next/link";
import type { Game } from "@/lib/catalog";
import Cover from "./Cover";

export default function GameCard({ game }: { game: Game }) {
  const min = game.items.length ? Math.min(...game.items.map((i) => i.price)) : 0;
  return (
    <Link href={`/game/${game.slug}`} className="group relative block aspect-[4/5] overflow-hidden rounded-[22px] shadow-[0_12px_28px_rgba(0,0,0,.22)] transition duration-200 hover:-translate-y-1">
      <div className="absolute inset-0"><Cover slug={game.slug} ratio="4/5" /></div>
      <span className="absolute left-3 top-3 rounded-full bg-black/40 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur">{game.ready ? "Demo" : "Segera"}</span>
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 pt-10 text-white">
        <p className="text-[11px] opacity-80">{game.category}</p>
        <p className="text-base font-bold leading-tight">{game.name}</p>
        <p className="mt-1 text-xs opacity-85">{game.ready ? `mulai Rp${min.toLocaleString("id-ID")}` : "nominal disiapkan"}</p>
      </div>
    </Link>
  );
}
