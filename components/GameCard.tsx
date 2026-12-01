import Link from "next/link";
import type { Game } from "@/lib/catalog";
import Cover from "./Cover";

export default function GameCard({ game }: { game: Game }) {
  const min = game.items.length ? Math.min(...game.items.map((i) => i.price)) : 0;
  return (
    <Link href={`/game/${game.slug}`} className="brut brut-hover group block bg-surface">
      <div className="relative border-b-[3px]">
        <Cover slug={game.slug} />
        <span className="absolute left-2 top-2 -rotate-3 border-[3px] border-black bg-pink px-2 py-0.5 text-[11px] font-black uppercase text-black">{game.ready ? "Demo" : "Segera"}</span>
      </div>
      <div className="p-3">
        <p className="text-[11px] font-black uppercase tracking-wider text-muted">{game.category}</p>
        <p className="mt-1 font-display text-2xl uppercase leading-tight">{game.name}</p>
        <p className="mt-2 inline-block bg-accent px-2 text-sm font-bold text-onaccent">{game.ready ? `mulai Rp${min.toLocaleString("id-ID")}` : "nominal disiapkan"}</p>
      </div>
    </Link>
  );
}
