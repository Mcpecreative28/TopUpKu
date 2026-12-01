import { games } from "@/lib/catalog";
import GameCard from "@/components/GameCard";

const steps = ["Pilih game", "Masukkan ID akun", "Pilih nominal", "Bayar & langsung masuk"];
const stats = [["< 1 mnt", "proses rata-rata"], ["24/7", "layanan"], ["Server", "harga dihitung ulang"]];

export default function Home() {
  return (
    <main className="relative overflow-hidden">
      <div className="blob left-[-12%] top-[-6%] h-[46vw] w-[46vw] bg-cyan-400/70" />
      <div className="blob right-[-10%] top-[18%] h-[40vw] w-[40vw] bg-fuchsia-500/70" style={{ animationDelay: "-7s" }} />
      <div className="blob bottom-[10%] left-[30%] h-[34vw] w-[34vw] bg-lime-400/40" style={{ animationDelay: "-12s" }} />

      <section className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-6 py-24">
        <span className="glass mb-6 w-fit rounded-full px-4 py-2 text-sm font-semibold uppercase tracking-widest">TopUpKu · top up game</span>
        <h1 className="font-display text-[17vw] uppercase leading-[0.88] md:text-[9.5rem]">
          Top up<br /><span className="neon-text">kilat.</span>
        </h1>
        <p className="mt-6 max-w-lg text-lg text-white/75">Diamond, UC, dan voucher game favoritmu. Pilih game, masukkan ID, selesai.</p>
        <div className="mt-10 flex flex-wrap gap-4">
          <a href="#game" className="btn-neon rounded-full px-9 py-4 font-display text-xl uppercase tracking-wide">Mulai top up</a>
          <a href="#cara" className="glass glass-hover rounded-full px-9 py-4 font-display text-xl uppercase tracking-wide">Cara kerja</a>
        </div>
        <div className="mt-14 grid max-w-2xl grid-cols-3 gap-4">
          {stats.map(([a, b]) => (
            <div key={a} className="glass rounded-2xl p-4"><p className="font-display text-3xl neon-text">{a}</p><p className="text-xs text-white/65">{b}</p></div>
          ))}
        </div>
      </section>

      <section id="game" className="relative mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10 font-display text-5xl uppercase">Game <span className="neon-text">populer</span></h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {games.map((g) => <GameCard key={g.slug} game={g} />)}
        </div>
      </section>

      <section id="cara" className="relative mx-auto max-w-6xl px-6 py-20">
        <h2 className="mb-10 font-display text-5xl uppercase">Cara <span className="neon-text">top up</span></h2>
        <ol className="grid gap-5 md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s} className="glass glass-hover rounded-3xl p-6">
              <span className="font-display text-7xl neon-text">0{i + 1}</span>
              <p className="mt-3 text-lg">{s}</p>
            </li>
          ))}
        </ol>
      </section>
    </main>
  );
}
