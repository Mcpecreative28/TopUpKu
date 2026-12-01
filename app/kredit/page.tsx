import Link from "next/link";

export const metadata = { title: "Kredit gambar — TopUpKu" };

export default function Kredit() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-6xl uppercase">Kredit <span className="hl">gambar</span></h1>
      <div className="brut mt-8 space-y-4 bg-surface p-6 text-lg font-semibold">
        <p>Saat ini website tidak memakai gambar atau artwork pihak ketiga. Semua cover game adalah ilustrasi geometris orisinal yang dibuat otomatis dari nama game.</p>
        <p>Nama game, logo, dan merek dagang milik publisher masing-masing. Website ini demo tugas sekolah, bukan situs resmi, dan tidak berafiliasi dengan publisher mana pun.</p>
        <p>Jika nanti artwork resmi dipasang dari press kit publisher, sumber dan lisensinya dicantumkan di halaman ini.</p>
      </div>
      <Link href="/" className="brut brut-hover mt-10 inline-block bg-accent px-4 py-2 font-black uppercase text-onaccent">← Kembali</Link>
    </main>
  );
}
