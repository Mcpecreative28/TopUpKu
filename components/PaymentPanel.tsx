"use client";
import { useEffect, useMemo, useRef, useState } from "react";

export type Order = {
  invoice: string; status: string; account: string; item: string;
  method: { id: string; name: string; group: string };
  subtotal: number; discount: number; fee: number; total: number; expiresInSec: number;
  instruction: { kind: "qris" | "va" | "code" | "app"; value: string }; note: string;
};
type St = "PENDING" | "PAID" | "PROCESSING" | "SUCCESS" | "FAILED" | "EXPIRED";
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;
const steps = ["Dibuat", "Dibayar", "Diproses", "Selesai"];
const stepOf: Record<St, number> = { PENDING: 0, PAID: 1, PROCESSING: 2, SUCCESS: 3, FAILED: 0, EXPIRED: 0 };

// QR palsu (acak deterministik) — sengaja tidak bisa dipindai.
function Qr({ seed }: { seed: string }) {
  const cells = useMemo(() => {
    let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return Array.from({ length: 625 }, () => { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 16) % 2 === 0; });
  }, [seed]);
  const finder = (x: number, y: number) => {
    for (const [ox, oy] of [[0, 0], [18, 0], [0, 18]]) {
      const dx = x - ox, dy = y - oy;
      if (dx >= 0 && dx < 7 && dy >= 0 && dy < 7) return dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4);
    }
    return null;
  };
  return (
    <svg viewBox="-1 -1 27 27" className="h-56 w-56 border bg-white" shapeRendering="crispEdges" role="img" aria-label="QR dummy, tidak bisa dipindai">
      {cells.map((on, i) => { const x = i % 25, y = Math.floor(i / 25); const f = finder(x, y); return (f === null ? on : f) ? <rect key={i} x={x} y={y} width="1" height="1" fill="#111" /> : null; })}
    </svg>
  );
}

export default function PaymentPanel({ order, onReset }: { order: Order; onReset: () => void }) {
  const [st, setSt] = useState<St>("PENDING");
  const [left, setLeft] = useState(order.expiresInSec);
  const [copied, setCopied] = useState(false);
  const first = useRef(true);

  useEffect(() => { if (st !== "PENDING") return; const t = setInterval(() => setLeft((l) => l - 1), 1000); return () => clearInterval(t); }, [st]);
  useEffect(() => { if (st === "PENDING" && left <= 0) setSt("EXPIRED"); }, [left, st]);
  useEffect(() => {
    if (st === "PAID") { const t = setTimeout(() => setSt("PROCESSING"), 1200); return () => clearTimeout(t); }
    if (st === "PROCESSING") { const t = setTimeout(() => setSt("SUCCESS"), 1500); return () => clearTimeout(t); }
  }, [st]);
  // sinkron status ke database + kabari efek suara/konfeti (diabaikan server jika belum login)
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    window.dispatchEvent(new CustomEvent("tk:pay", { detail: st }));
    fetch("/api/order/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ invoice: order.invoice, status: st }) }).catch(() => {});
  }, [st, order.invoice]);

  const ins = order.instruction;
  const mm = String(Math.floor(Math.max(left, 0) / 60)).padStart(2, "0"), ss = String(Math.max(left, 0) % 60).padStart(2, "0");
  const copy = async () => { try { await navigator.clipboard.writeText(ins.value); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch {} };
  const bad = st === "FAILED" || st === "EXPIRED";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-2xl font-bold">{order.invoice}</p>
        <span className={`border px-3 py-1 text-sm font-bold ${bad ? "bg-danger text-white" : st === "SUCCESS" ? "bg-success text-white" : "bg-surface2"}`}>{st === "EXPIRED" ? "KEDALUWARSA" : st === "FAILED" ? "GAGAL" : st}</span>
      </div>
      <ol className="grid grid-cols-4 gap-2 text-center text-xs font-bold">
        {steps.map((s, i) => <li key={s} className={`border py-2 ${!bad && i <= stepOf[st] ? "bg-accent text-onaccent" : "bg-bg text-muted"}`}>{s}</li>)}
      </ol>
      {st === "PENDING" && (
        <div className="space-y-4 border bg-bg p-4">
          <p className="font-bold">Bayar dalam <span className="text-2xl font-extrabold">{mm}:{ss}</span> via {order.method.name}</p>
          {ins.kind === "qris" && <><Qr seed={ins.value} /><p className="text-sm text-muted">QR dummy. Di sistem sungguhan, scan dengan aplikasi bank/e-wallet apa pun.</p></>}
          {(ins.kind === "va" || ins.kind === "code") && (
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-muted">{ins.kind === "va" ? `Nomor Virtual Account ${order.method.name}` : `Kode pembayaran ${order.method.name}`}</p>
              <p className="mt-1 break-all text-3xl font-extrabold">{ins.value}</p>
              <button type="button" onClick={copy} className="mt-3 border bg-surface px-4 py-2 text-sm font-bold">{copied ? "Tersalin!" : "Salin"}</button>
            </div>
          )}
          {ins.kind === "app" && <p>Buka aplikasi <b>{ins.value}</b> dan konfirmasi pembayaran sebesar <b>{rp(order.total)}</b>. (Simulasi)</p>}
        </div>
      )}
      <dl className="space-y-1 border-t pt-4 text-sm">
        <div className="flex justify-between"><dt className="text-muted">Akun</dt><dd>{order.account}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Produk</dt><dd>{order.item}</dd></div>
        <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd>{rp(order.subtotal)}</dd></div>
        {order.discount > 0 && <div className="flex justify-between text-success"><dt>Diskon voucher</dt><dd>−{rp(order.discount)}</dd></div>}
        <div className="flex justify-between"><dt className="text-muted">Biaya layanan</dt><dd>{order.fee === 0 ? "Gratis" : rp(order.fee)}</dd></div>
        <div className="flex items-end justify-between border-t pt-2"><dt className="font-bold">Total</dt><dd className="text-3xl font-extrabold">{rp(order.total)}</dd></div>
      </dl>
      {st === "PENDING" && (
        <div className="grid gap-3 sm:grid-cols-2">
          <button type="button" onClick={() => setSt("PAID")} className="border bg-success px-4 py-3 font-bold text-white">Simulasi berhasil</button>
          <button type="button" onClick={() => setSt("FAILED")} className="border bg-danger px-4 py-3 font-bold text-white">Simulasi gagal</button>
        </div>
      )}
      {st === "SUCCESS" && <p className="border bg-surface2 p-4 font-bold">Top up berhasil (simulasi). Item dikirim ke akun {order.account}.</p>}
      {bad && <p className="border bg-surface2 p-4 font-bold">{st === "EXPIRED" ? "Waktu pembayaran habis." : "Pembayaran gagal."} Tidak ada dana yang terpotong.</p>}
      {st !== "PENDING" && st !== "PAID" && st !== "PROCESSING" && (
        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={onReset} className="border bg-accent px-5 py-3 font-bold text-onaccent">Pesanan baru</button>
          {st === "SUCCESS" && <button type="button" onClick={() => window.print()} className="border bg-surface px-5 py-3 font-bold">Cetak invoice</button>}
        </div>
      )}
      <p className="text-xs text-muted">{order.note}</p>
    </div>
  );
}
