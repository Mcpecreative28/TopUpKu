import { notFound } from "next/navigation";
import Link from "next/link";
import { games, getGame } from "@/lib/catalog";
import OrderForm from "@/components/OrderForm";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const game = getGame(slug);
  if (!game) notFound();
  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="blob left-[-10%] top-[-8%] h-[44vw] w-[44vw] bg-cyan-400/60" />
      <div className="blob right-[-12%] top-[30%] h-[38vw] w-[38vw] bg-fuchsia-500/60" style={{ animationDelay: "-8s" }} />
      <div className="relative mx-auto max-w-3xl px-6 py-16">
        <Link href="/" className="glass rounded-full px-4 py-2 text-sm">← Kembali</Link>
        <p className="mt-10 text-sm font-semibold uppercase tracking-widest text-cyan-300">{game.category}</p>
        <h1 className="font-display text-6xl uppercase md:text-8xl"><span className="neon-text">{game.name}</span></h1>
        <div className="glass mt-8 rounded-3xl p-6 md:p-8"><OrderForm game={game} /></div>
      </div>
    </main>
  );
}
