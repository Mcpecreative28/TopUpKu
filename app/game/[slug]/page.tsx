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
    <main className="mx-auto max-w-5xl px-6 py-16">
      <Link href="/" className="text-sm uppercase tracking-widest text-steel">← Kembali</Link>
      <p className="mt-10 text-sm uppercase tracking-widest text-volt">{game.category}</p>
      <h1 className="font-display text-6xl uppercase md:text-8xl">{game.name}</h1>
      <OrderForm game={game} />
    </main>
  );
}
