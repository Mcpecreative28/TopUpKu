import { games, categories } from "@/lib/catalog";
import Catalog from "@/components/Catalog";

const how = [["Pilih game", "Cari dari 33 game demo, lalu buka halamannya."], ["Isi data & nominal", "User ID, Zone ID atau server, lalu pilih nominal dan voucher."], ["Bayar (simulasi)", "QRIS, e-wallet, VA, atau minimarket. Tidak ada uang asli."]];
const faq = [["Apakah ini situs resmi?", "Bukan. Ini demo tugas sekolah. Nama game milik publisher masing-masing."], ["Apakah pembayarannya nyata?", "Tidak. Semua metode, kode, dan voucher hanya simulasi."], ["Kenapa ada game berlabel Segera?", "Data akun dan nominalnya belum diverifikasi, jadi belum bisa dipesan."]];
const trust = ["Harga akhir terlihat sebelum bayar", "Voucher diskon", "13 metode bayar simulasi"];

export default function Home() {
  return (
    <main>
      <div className="mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 md:grid-cols-[1.1fr_.9fr] md:py-20">
        <div>
          <h1 className="text-4xl leading-[1.1] md:text-6xl">Top up game, selesai sebelum kopimu dingin.</h1>
          <p className="mt-4 max-w-md text-lg text-muted">Pilih game, isi ID, bayar. Harga akhir sudah kelihatan sebelum kamu menekan tombol bayar, tanpa biaya tersembunyi.</p>
          <a href="#game" className="mt-6 inline-flex min-h-12 items-center rounded-full bg-accent px-7 font-semibold text-onaccent">Pilih game ↓</a>
          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {trust.map((t) => <li key={t} className="flex items-center gap-1.5"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="var(--success)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>{t}</li>)}
          </ul>
        </div>
        <div aria-hidden="true" className="mx-auto w-full max-w-sm">
          <svg viewBox="0 0 460 380" className="h-auto w-full">
            <rect x="30" y="120" width="380" height="220" rx="18" fill="var(--surface)" stroke="var(--text)" strokeWidth="4" />
            <path d="M30 138a18 18 0 0 1 18-18h344a18 18 0 0 1 18 18v12H30z" fill="#FF6B4A" />
            <rect x="70" y="190" width="210" height="100" rx="12" fill="var(--surface-2)" stroke="var(--text)" strokeWidth="4" />
            <rect x="86" y="206" width="178" height="12" rx="6" fill="var(--text)" />
            <rect x="310" y="190" width="70" height="100" rx="12" fill="#FFC83D" stroke="var(--text)" strokeWidth="4" />
            <circle cx="345" cy="70" r="26" fill="#FFC83D" stroke="var(--text)" strokeWidth="4" />
            <path d="M345 58v24M333 70h24" stroke="#1A1300" strokeWidth="6" strokeLinecap="round" />
            <circle cx="110" cy="62" r="18" fill="#FF6B4A" stroke="var(--text)" strokeWidth="4" />
            <circle cx="230" cy="40" r="12" fill="#7B5CFF" stroke="var(--text)" strokeWidth="3.5" />
          </svg>
        </div>
      </div>

      <section id="game" className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-3xl md:text-4xl">Pilih game</h2>
        <Catalog games={games} categories={categories} />
      </section>

      <section className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-3xl md:text-4xl">Cara beli</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {how.map(([t, d], i) => (
            <div key={t} className="border bg-surface p-6">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-accent font-bold text-onaccent">{i + 1}</span>
              <h3 className="mt-3 text-xl">{t}</h3>
              <p className="mt-1 text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="bantuan" className="mx-auto max-w-6xl px-4 py-10">
        <h2 className="mb-6 text-3xl md:text-4xl">Bantuan</h2>
        {faq.map(([q, a]) => (
          <details key={q} className="mb-3 border bg-surface px-5 py-4">
            <summary className="cursor-pointer font-semibold">{q}</summary>
            <p className="mt-2 max-w-prose text-muted">{a}</p>
          </details>
        ))}
      </section>
    </main>
  );
}
