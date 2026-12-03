import type { Metadata } from "next";
import Link from "next/link";
import { Sora } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";
import Ambient from "@/components/Ambient";
import AuthNav from "@/components/AuthNav";
import Announce from "@/components/Announce";
import Backdrop from "@/components/Backdrop";
import Fx from "@/components/Fx";
import "./globals.css";
import "./perf.css";
import "./store.css";
import "./arcade.css";

const sora = Sora({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "TopUpKu — Top up game cepat dan jelas (demo)",
  description: "Demo tugas sekolah: top up game dengan harga akhir terlihat sebelum bayar. Pembayaran hanya simulasi.",
};

// Tema gelap (lobi arcade) adalah default; pilihan pengguna tersimpan. Skrip jalan sebelum paint agar tanpa kilatan.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":true;document.documentElement.classList.toggle("dark",d)}catch(e){document.documentElement.classList.add("dark")}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${sora.variable} dark`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-body antialiased">
        <a href="#game" className="sr">Lewati ke daftar game</a>
        <Backdrop />
        <Fx />
        <Announce />
        <header className="glass-head sticky top-0 z-40 border-b" style={{ borderRadius: 0 }}>
          <div className="mx-auto flex min-h-16 max-w-[1120px] items-center justify-between gap-2 px-4">
            <Link href="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight" aria-label="TopUpKu, ke beranda">
              <svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true"><circle cx="20" cy="20" r="15" fill="#FFC83D" stroke="#B98A00" strokeWidth="2.5" /><path d="M20 12v16M12 20h16" stroke="#1A1300" strokeWidth="3.5" strokeLinecap="round" /><circle cx="29" cy="11" r="2.2" fill="#FF6B4A" /></svg>
              TopUpKu
            </Link>
            <nav className="flex items-center gap-1.5 text-sm font-medium">
              <Link href="/#game" className="hidden rounded-xl px-3 py-2 hover:bg-surface md:block">Pilih game</Link>
              <Link href="/#cara" className="hidden rounded-xl px-3 py-2 hover:bg-surface md:block">Cara beli</Link>
              <Link href="/#bantuan" className="hidden rounded-xl px-3 py-2 hover:bg-surface sm:block">Bantuan</Link>
              <Ambient />
              <ThemeToggle />
              <AuthNav />
            </nav>
          </div>
        </header>
        <SmoothScroll>{children}</SmoothScroll>
        <footer className="mt-8 border-t text-sm text-muted" style={{ borderRadius: 0 }}>
          <div className="mx-auto flex max-w-[1120px] flex-wrap justify-between gap-3 px-4 py-6">
            <span>© 2026 TopUpKu. Situs demo tugas sekolah, harga dan pembayaran hanya simulasi. Nama game adalah merek dagang pemiliknya masing-masing.</span>
            <Link href="/kredit" className="underline">Kredit gambar</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
