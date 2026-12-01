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
      <Link href="/#game" className="brut brut-hover inline-block bg-surface px-3 py-1 text-sm font-black uppercase">← Semua game</Link>
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="brut"><Cover slug={game.slug} ratio="16/9" /></div>
          <p className="mt-8 text-xs font-black uppercase tracking-[0.2em]">{game.category} · {game.publisher}</p>
          <h1 className="font-display text-6xl uppercase leading-[0.9] md:text-7xl"><span className="hl">{game.name}</span></h1>
          <p className="mt-6 text-lg font-semibold">Halaman demo tugas sekolah; bukan situs resmi. Harga, voucher, dan pembayaran hanya simulasi.</p>
          {game.ready && <p className="mt-3 text-sm text-muted">Data akun dan nominal ditulis dari pengetahuan umum, belum diverifikasi ke publisher.</p>}
        </div>
        <aside className="lg:col-span-7">
          <div className="brut bg-surface p-5 md:p-6 lg:sticky lg:top-24">
            {game.ready ? <OrderForm game={game} /> : <p className="text-lg font-semibold">Data akun dan nominal game ini sedang disiapkan. Belum bisa dibeli.</p>}
          </div>
        </aside>
      </div>
      <h2 className="mb-6 mt-20 font-display text-4xl uppercase">Game lain, genre sama</h2>
      <div className="grid grid-cols-2 gap-5 md:grid-cols-4">{more.map((g) => <GameCard key={g.slug} game={g} />)}</div>
    </main>
  );
}
