import { games, categories } from "@/lib/catalog";
import Catalog from "@/components/Catalog";

const steps = [["Pilih game", "Cari dari 33 game demo."], ["Isi ID akun", "Cukup User ID, tanpa password."], ["Pilih nominal", "Harga final dihitung server."], ["Bayar (simulasi)", "Mock payment, tidak ada uang asli."]];
const ticker = games.map((g) => g.name);

export default function Home() {
  return (
    <main>
      <section className="gridbg grain relative border-b">
        <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-5 py-20 md:grid-cols-12 md:py-32">
          <div className="md:col-span-8">
            <p className="inline-block bg-accent px-3 py-1 text-xs font-bold uppercase tracking-[0.25em] text-onaccent">Season 01 · Demo</p>
            <h1 className="mt-6 font-display text-[19vw] uppercase leading-[0.82] tracking-tight md:text-[10.5rem]">
              Top up<br />tanpa <span className="text-accent">ribet.</span>
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-6 md:col-span-4">
            <p className="border-l-4 border-accent pl-4 text-lg">Isi diamond, UC, dan voucher game favoritmu. Katalog lintas genre, checkout simulasi, harga transparan.</p>
            <a href="#game" className="w-fit bg-accent px-8 py-4 font-display text-2xl uppercase tracking-wide text-onaccent hover:-translate-y-1">Cari game ↓</a>
            <dl className="grid grid-cols-3 border-t pt-4 text-center">
              {[["33", "game"], ["6", "genre"], ["0", "uang asli"]].map(([a, b]) => (
                <div key={b}><dt className="font-display text-4xl">{a}</dt><dd className="text-xs uppercase tracking-widest text-muted">{b}</dd></div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b bg-accent py-3 text-onaccent" aria-hidden="true">
        <div className="marquee font-display text-2xl uppercase">
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t} ✦</span>)}
        </div>
      </div>

      <section id="game" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <h2 className="mb-10 font-display text-6xl uppercase">Semua <span className="text-accent">game</span></h2>
        <Catalog games={games} categories={categories} />
      </section>

      <section className="border-y bg-surface">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <h2 className="mb-10 font-display text-6xl uppercase">Cara <span className="text-accent">top up</span></h2>
          <ol className="grid md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="border-t-4 border-accent p-6 md:border-l md:border-t-0 md:first:border-l-0">
                <span className="font-display text-8xl text-accent">0{i + 1}</span>
                <p className="mt-2 font-display text-2xl uppercase">{t}</p>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
