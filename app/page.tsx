import { games, categories } from "@/lib/catalog";
import Catalog from "@/components/Catalog";

const steps = [["Pilih game", "Cari dari 33 game demo."], ["Isi data akun", "User ID, Zone ID, atau server."], ["Pilih nominal", "Voucher diskon bisa dipakai."], ["Bayar (simulasi)", "QRIS, e-wallet, VA, minimarket."]];
const ticker = games.map((g) => g.name);

export default function Home() {
  return (
    <main>
      <section className="gridbg border-b">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-12 md:py-28">
          <div className="md:col-span-8">
            <p className="inline-block -rotate-2 border bg-surface2 px-3 py-1 text-sm font-bold uppercase tracking-widest shadow-nbs">Demo · pembayaran simulasi</p>
            <h1 className="mt-6 font-display text-[16vw] uppercase leading-[0.88] md:text-[9rem]">
              Top up<br />tanpa<br /><span className="inline-block -rotate-2 border bg-accent px-4 text-onaccent shadow-nb">ribet!</span>
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-6 md:col-span-4">
            <p className="border bg-surface p-4 text-lg font-medium">Isi diamond, UC, dan voucher game favoritmu. Pakai kode voucher, bayar lewat QRIS, e-wallet, VA, atau minimarket (semuanya simulasi).</p>
            <a href="#game" className="w-fit border bg-accent px-8 py-4 font-display text-xl uppercase text-onaccent">Cari game ↓</a>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b bg-surface2 py-3" aria-hidden="true">
        <div className="marquee font-display text-2xl uppercase">
          {[...ticker, ...ticker].map((t, i) => <span key={i}>{t} ★</span>)}
        </div>
      </div>

      <section id="game" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-20">
        <h2 className="mb-10 font-display text-5xl uppercase md:text-6xl">Semua <span className="border bg-accent px-3 text-onaccent">game</span></h2>
        <Catalog games={games} categories={categories} />
      </section>

      <section className="border-y bg-surface2">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <h2 className="mb-10 font-display text-5xl uppercase md:text-6xl">Cara top up</h2>
          <ol className="grid gap-5 md:grid-cols-4">
            {steps.map(([t, d], i) => (
              <li key={t} className="border bg-surface p-6 shadow-nb">
                <span className="font-display text-7xl">0{i + 1}</span>
                <p className="mt-2 font-display text-xl uppercase">{t}</p>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
