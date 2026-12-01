import Link from "next/link";
import type { Game } from "@/lib/catalog";
import Cover from "./Cover";

export default function GameCard({ game }: { game: Game }) {
  const min = game.items.length ? Math.min(...game.items.map((i) => i.price)) : 0;
  return (
    <Link href={`/game/${game.slug}`} className="group block border bg-surface transition duration-300 hover:-translate-y-1 hover:border-accent">
      <div className="relative">
        <Cover slug={game.slug} />
        <span className="absolute right-0 top-0 bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-widest text-onaccent">{game.ready ? "Demo" : "Segera"}</span>
      </div>
      <div className="border-t p-4">
        <p className="text-[11px] font-semibold uppercase tracking-widest text-muted">{game.category}</p>
        <p className="mt-1 font-display text-2xl uppercase leading-tight group-hover:text-accent">{game.name}</p>
        <p className="mt-2 text-sm text-muted">{game.ready ? `mulai Rp${min.toLocaleString("id-ID")}` : "nominal sedang disiapkan"}</p>
      </div>
    </Link>
  );
}
