import Link from "next/link";
import { games } from "@/lib/catalog";

const steps = ["Pilih game", "Masukkan ID akun", "Pilih nominal", "Bayar & selesai"];

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid min-h-[80vh] max-w-6xl content-end px-6 pb-16 pt-24">
        <p className="text-sm uppercase tracking-[0.3em] text-volt">TopUpKu / Season 01</p>
        <h1 className="font-display text-[18vw] uppercase leading-[0.85] md:text-[11rem]">Isi ulang.<br />Langsung main.</h1>
        <a href="#game" className="mt-10 w-fit bg-volt px-8 py-4 font-display text-xl uppercase text-ink">Pilih game</a>
      </section>

      <section id="game" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-8 border-b border-steel/40 pb-4 font-display text-4xl uppercase">Game populer</h2>
        <div className="grid gap-px bg-steel/30 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => (
            <Link key={g.slug} href={`/game/${g.slug}`} className="group bg-ink p-8 transition hover:-translate-y-1 hover:bg-[#161814]">
              <p className="text-xs uppercase tracking-widest text-steel">{g.category}</p>
              <p className="mt-16 font-display text-4xl uppercase group-hover:text-volt">{g.name}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="mb-8 border-b border-steel/40 pb-4 font-display text-4xl uppercase">Cara top up</h2>
        <ol className="grid gap-6 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s}><span className="font-display text-6xl text-volt">0{i + 1}</span><p className="mt-2">{s}</p></li>
          ))}
        </ol>
      </section>
    </main>
  );
}
