import { notFound, redirect } from "next/navigation";
import { games, getGame } from "@/lib/catalog";

export function generateStaticParams() {
  return games.map((g) => ({ slug: g.slug }));
}

// Alur beli sekarang satu halaman di beranda; rute lama diarahkan ke sana dengan game terpilih.
export default async function GamePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!getGame(slug)) notFound();
  redirect(`/?game=${slug}`);
}
