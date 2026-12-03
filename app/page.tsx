import Storefront from "@/components/Storefront";
import { games } from "@/lib/catalog";
import { methods, vouchers } from "@/lib/payments";

const faq = [
  ["Kalau salah memasukkan ID, bagaimana?", "Periksa format ID sebelum membayar. Ini situs demo, jadi tidak ada pengiriman item sungguhan."],
  ["Apakah perlu memberikan password akun game?", "Tidak. Hanya ID pemain, dan server atau tag kalau gamenya memintanya. Jangan pernah membagikan password ke siapa pun."],
  ["Kode promo apa yang bisa dicoba?", "HEMAT10, PELAJAR, GAMERBARU, dan BEBASADMIN. Promo butuh akun, dan tiap kode hanya bisa dipakai 1x per akun."],
  ["Kenapa ada game berlabel Segera?", "Data akun dan nominalnya belum diverifikasi, jadi belum bisa dipesan."],
  ["Apakah ini situs resmi?", "Bukan. Ini demo tugas sekolah. Nama game milik publisher masing-masing, dan semua pembayaran hanya simulasi."],
];
const stats: [number, string][] = [[games.length, "game di katalog"], [games.filter((g) => g.ready).length, "siap dipesan"], [methods.length, "metode bayar (simulasi)"], [vouchers.length, "kode promo"]];
const K = { stroke: "#0B1820", strokeWidth: 3 };

export default function Home() {
  return (
    <main>
      <Storefront />
      <section className="sec"><div className="wrap strip">
        {stats.map(([n, l]) => <div className="box" key={l}><b data-to={n}>{n}</b><span>{l}</span></div>)}
      </div></section>
      <section id="cara" className="sec"><div className="wrap">
        <h2>Cara belinya</h2>
        <div className="how">
          <div className="box"><svg viewBox="0 0 56 56" aria-hidden="true"><rect x="8" y="8" width="40" height="40" rx="10" fill="#FFC83D" {...K} /><path d="M18 24h20M18 32h12" stroke="#0B1820" strokeWidth="4" strokeLinecap="round" /></svg><h3>Isi data akun</h3><p>Tulis ID pemain, plus server atau tag kalau diminta. Formatnya dicek langsung.</p></div>
          <div className="box"><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="20" fill="#FF6B4A" {...K} /><path d="M28 18v20M18 28h20" stroke="#0B1820" strokeWidth="5" strokeLinecap="round" /></svg><h3>Pilih nominal</h3><p>Pilih paket dan cara bayar. Biaya admin dan promo langsung terhitung.</p></div>
          <div className="box"><svg viewBox="0 0 56 56" aria-hidden="true"><path d="M30 6L12 32h14l-2 18 20-28H30z" fill="#FFC83D" strokeLinejoin="round" {...K} /></svg><h3>Bayar (simulasi)</h3><p>QRIS, e-wallet, virtual account, atau minimarket. Tidak ada uang asli.</p></div>
        </div>
      </div></section>
      <section id="bantuan" className="sec"><div className="wrap">
        <h2>Pertanyaan yang sering muncul</h2>
        {faq.map(([q, a]) => <details key={q} className="box"><summary>{q}</summary><p>{a}</p></details>)}
      </div></section>
    </main>
  );
}
