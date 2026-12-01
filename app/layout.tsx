import type { Metadata } from "next";
import Link from "next/link";
import { Anton, Space_Grotesk } from "next/font/google";
import SmoothScroll from "@/components/SmoothScroll";
import ThemeToggle from "@/components/ThemeToggle";
import "./globals.css";

const display = Anton({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Space_Grotesk({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "TopUpKu — Demo top up game",
  description: "Demo tugas sekolah: katalog top up game dengan mock payment. Bukan situs resmi game mana pun.",
};

// Cegah flash tema: jalan sebelum paint. String statis, bukan input pengguna.
const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-body antialiased">
        <header className="sticky top-0 z-40 border-b bg-bg">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
            <Link href="/" className="font-display text-3xl uppercase tracking-tight">TopUp<span className="text-accent">Ku</span></Link>
            <nav className="flex items-center gap-6 text-sm font-semibold uppercase tracking-widest">
              <Link href="/#game" className="hover:text-accent">Game</Link>
              <Link href="/kredit" className="hidden hover:text-accent sm:block">Kredit</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <SmoothScroll>{children}</SmoothScroll>
        <footer className="mt-24 border-t bg-surface">
          <div className="mx-auto max-w-7xl px-5 py-10 text-sm text-muted">
            <p className="font-display text-5xl uppercase text-text">TopUpKu</p>
            <p className="mt-4 font-semibold text-accent">Demo untuk tugas sekolah.</p>
            <p className="mt-1 max-w-2xl">Bukan situs resmi game mana pun. Semua nama game dan merek milik pemiliknya masing-masing. Pembayaran hanya simulasi.</p>
            <Link href="/kredit" className="mt-4 inline-block underline">Kredit gambar</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
