import { games, categories } from "@/lib/catalog";
import Catalog from "@/components/Catalog";

const steps = [["Pilih game", "Cari dari 33 game demo.", "bg-accent"], ["Isi data akun", "ID, server, atau tag sesuai game.", "bg-pink"], ["Voucher & bayar", "QRIS, e-wallet, VA, minimarket.", "bg-cyan"], ["Selesai", "Simulasi, tanpa uang asli.", "bg-surface"]];
const ticker = games.map((g) => g.name);

export default function Home() {
  return (
    <main>
      <section className="dots border-b-[3px]">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 md:grid-cols-12 md:py-24">
          <div className="md:col-span-8">
            <span className="brut inline-block -rotate-2 bg-pink px-3 py-1 text-sm font-black uppercase text-black">100% dummy · tugas sekolah</span>
            <h1 className="mt-6 font-display text-[17vw] uppercase leading-[0.9] md:text-[9rem]">
              Top up <span className="hl">game</span><br /><span className="brut inline-block rotate-1 bg-cyan px-3 text-black">kilat!</span>
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-6 md:col-span-4">
            <p className="brut bg-surface p-4 text-lg font-semibold">Diamond, UC, dan voucher game favoritmu. Banyak metode bayar, kode voucher, harga transparan.</p>
            <a href="#game" className="brut brut-hover w-fit bg-accent px-8 py-4 font-display text-2xl uppercase text-onaccent">Cari game ↓</a>
          </div>
        </div>
      </section>

      <div className="overflow-hidden border-b-[3px] bg-pink py-3 text-black" aria-hidden="true">
        <div className="marquee font-display text-2xl uppercase">{[...ticker, ...ticker].map((t, i) => <span key={i}>{t} ✳</span>)}</div>
      </div>

      <section id="game" className="mx-auto max-w-7xl scroll-mt-20 px-5 py-20">
        <h2 className="mb-10 font-display text-6xl uppercase">Semua <span className="hl">game</span></h2>
        <Catalog games={games} categories={categories} />
      </section>

      <section className="border-y-[3px] bg-surface2">
        <div className="mx-auto max-w-7xl px-5 py-20">
          <h2 className="mb-10 font-display text-6xl uppercase">Cara <span className="hl">top up</span></h2>
          <ol className="grid gap-6 md:grid-cols-4">
            {steps.map(([t, d, c], i) => (
              <li key={t} className={`brut ${c} p-5 text-black ${c === "bg-surface" ? "!text-text" : ""}`}>
                <span className="font-display text-7xl">0{i + 1}</span>
                <p className="mt-2 font-display text-2xl uppercase">{t}</p>
                <p className="mt-1 font-semibold">{d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </main>
  );
}
