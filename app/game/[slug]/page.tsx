import { notFound } from "next/navigation";
import Link from "next/link";
import { games, getGame } from "@/lib/catalog";
import OrderForm from "@/components/OrderForm";
import Cover from "@/components/Cover";
import GameCard from "@/components/GameCard";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  const more = games.filter((g) => g.category === game.category && g.slug !== game.slug).slice(0, 4);
  return (
    <main className="mx-auto max-w-7xl px-5 py-10">
      <Link href="/#game" className="text-sm font-semibold uppercase tracking-widest text-muted hover:text-accent">← Semua game</Link>
      <div className="mt-6 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="border"><Cover slug={game.slug} ratio="16/9" /></div>
          <p className="mt-8 text-xs font-bold uppercase tracking-[0.25em] text-accent">{game.category} · {game.publisher}</p>
          <h1 className="font-display text-6xl uppercase leading-[0.9] md:text-8xl">{game.name}</h1>
          <p className="mt-6 max-w-2xl text-lg text-muted">Top up {game.unit} untuk {game.name} (publisher: {game.publisher}). Ini halaman demo tugas sekolah; bukan situs resmi dan tidak ada transaksi nyata.</p>
          <h2 className="mt-10 font-display text-3xl uppercase">Cara top up</h2>
          <ol className="mt-3 list-decimal space-y-1 pl-5 text-muted"><li>Masukkan {game.idLabel}.</li><li>Pilih nominal {game.unit}.</li><li>Tekan beli, lalu simulasikan pembayaran.</li></ol>
        </div>
        <aside className="lg:col-span-5">
          <div className="border bg-surface p-6 lg:sticky lg:top-24"><OrderForm game={game} /></div>
        </aside>
      </div>
      <h2 className="mb-6 mt-20 font-display text-4xl uppercase">Game lain, genre sama</h2>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">{more.map((g) => <GameCard key={g.slug} game={g} />)}</div>
    </main>
  );
}
