import Link from "next/link";

export const metadata = { title: "Kredit gambar — TopUpKu" };

export default function Kredit() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-16">
      <h1 className="font-display text-6xl uppercase">Kredit <span className="text-accent">gambar</span></h1>
      <div className="mt-8 space-y-4 text-lg text-muted">
        <p>Saat ini website tidak memakai gambar atau artwork pihak ketiga. Semua cover game adalah ilustrasi geometris orisinal yang dibuat otomatis dari nama game.</p>
        <p>Nama game, logo, dan merek dagang adalah milik publisher masing-masing. Website ini adalah demo tugas sekolah, bukan situs resmi, dan tidak berafiliasi dengan publisher mana pun.</p>
        <p>Jika nanti artwork resmi dipasang dari press kit publisher, sumber dan lisensinya akan dicantumkan di halaman ini.</p>
      </div>
      <Link href="/" className="mt-10 inline-block underline">← Kembali</Link>
    </main>
  );
}
