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

const themeScript = `(function(){try{var t=localStorage.getItem("theme");var d=t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d)}catch(e){}})()`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning className={`${display.variable} ${body.variable}`}>
      <head><script dangerouslySetInnerHTML={{ __html: themeScript }} /></head>
      <body className="font-body font-medium antialiased">
        <header className="sticky top-0 z-40 border-b-[3px] bg-surface">
          <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-3">
            <Link href="/" className="font-display text-3xl uppercase tracking-tight">TopUp<span className="hl ml-1">Ku</span></Link>
            <nav className="flex items-center gap-5 text-sm font-black uppercase tracking-wider">
              <Link href="/#game" className="underline decoration-4 underline-offset-4 hover:decoration-[var(--pink)]">Game</Link>
              <Link href="/kredit" className="hidden underline decoration-4 underline-offset-4 hover:decoration-[var(--pink)] sm:block">Kredit</Link>
              <ThemeToggle />
            </nav>
          </div>
        </header>
        <SmoothScroll>{children}</SmoothScroll>
        <footer className="mt-24 border-t-[3px] bg-accent text-onaccent">
          <div className="mx-auto max-w-7xl px-5 py-10 text-sm font-semibold">
            <p className="font-display text-5xl uppercase">TopUpKu</p>
            <p className="mt-4 inline-block border-[3px] border-black bg-white px-3 py-1 font-black uppercase text-black">Demo untuk tugas sekolah</p>
            <p className="mt-3 max-w-2xl">Bukan situs resmi game mana pun. Semua nama game dan merek milik pemiliknya. Semua pembayaran, harga, dan voucher hanya simulasi.</p>
            <Link href="/kredit" className="mt-4 inline-block underline">Kredit gambar</Link>
          </div>
        </footer>
      </body>
    </html>
  );
}
