"use client";
import { useEffect, useMemo, useState } from "react";
import type { Game } from "@/lib/catalog";
import { groups, methods, quote, rp, vouchers } from "@/lib/payment";
import Qr from "./Qr";

type Quote = ReturnType<typeof quote>;
type Order = {
  invoice: string; expiresAt: number; account: string; item: string; gameName: string; method: string; voucher: string | null;
  breakdown: Quote; instruction: { kind: "qr" | "app" | "va" | "code"; label: string; value: string }; note: string;
};
type Status = "PENDING" | "PAID" | "PROCESSING" | "SUCCESS" | "FAILED" | "EXPIRED";
const timeline = ["Dibuat", "Dibayar", "Diproses", "Selesai"];
const idx: Record<Status, number> = { PENDING: 0, PAID: 1, PROCESSING: 2, SUCCESS: 3, FAILED: 0, EXPIRED: 0 };

export default function OrderForm({ game }: { game: Game }) {
  const [step, setStep] = useState(1);
  const [itemId, setItemId] = useState(game.items[0].id);
  const [vals, setVals] = useState<Record<string, string>>({});
  const [method, setMethod] = useState("qris");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const [vErr, setVErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [status, setStatus] = useState<Status>("PENDING");
  const [left, setLeft] = useState(0);
  const [key, setKey] = useState(() => crypto.randomUUID());

  const item = game.items.find((i) => i.id === itemId) ?? game.items[0];
  const q = useMemo(() => quote(item.price, method, applied), [item, method, applied]);
  const fieldOk = (k: string) => { const f = game.fields.find((x) => x.key === k)!; const v = (vals[k] ?? "").trim(); return f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v); };
  const valid = game.fields.every((f) => fieldOk(f.key));
  const itemGroups = [...new Set(game.items.map((i) => i.group))];

  useEffect(() => {
    if (step !== 3 || status !== "PENDING" || !order) return;
    const t = setInterval(() => { const s = Math.max(0, Math.round((order.expiresAt - Date.now()) / 1000)); setLeft(s); if (s === 0) setStatus("EXPIRED"); }, 1000);
    return () => clearInterval(t);
  }, [step, status, order]);
  useEffect(() => {
    if (status !== "PAID" && status !== "PROCESSING") return;
    const t = setTimeout(() => setStatus(status === "PAID" ? "PROCESSING" : "SUCCESS"), status === "PAID" ? 1200 : 1800);
    return () => clearTimeout(t);
  }, [status]);

  function applyVoucher() {
    const c = code.trim().toUpperCase();
    const r = quote(item.price, method, c);
    if (!c) { setApplied(""); setVErr(""); } else if (r.error) { setApplied(""); setVErr(r.error); } else { setApplied(c); setVErr(""); }
  }

  async function createOrder() {
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gameSlug: game.slug, itemId, fields: vals, payment: method, voucher: applied || undefined, qty: 1, idempotencyKey: key }) });
      const data = await r.json();
      if (!r.ok) { setErr(data.error ?? "Gagal membuat pesanan"); } else { setOrder(data as Order); setLeft(900); setStatus("PENDING"); setStep(3); }
    } catch { setErr("Koneksi bermasalah"); }
    setBusy(false);
  }
  function reset() { setStep(1); setOrder(null); setStatus("PENDING"); setKey(crypto.randomUUID()); setApplied(""); setCode(""); }

  const btn = "brut brut-hover w-full py-4 font-display text-2xl uppercase tracking-wide disabled:opacity-40 disabled:pointer-events-none";
  const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");

  return (
    <div className="space-y-6">
      <ol className="grid grid-cols-3 gap-2 text-xs font-black uppercase">
        {["Akun & nominal", "Voucher & bayar", "Bayar"].map((s, i) => (
          <li key={s} className={`border-[3px] px-2 py-2 text-center ${step === i + 1 ? "bg-pink text-black" : "bg-surface"}`}>{i + 1}. {s}</li>
        ))}
      </ol>

      {step === 1 && (<>
        <div className="grid gap-4 sm:grid-cols-2">
          {game.fields.map((f) => (
            <label key={f.key} className="block text-xs font-black uppercase tracking-widest">{f.label}
              {f.options ? (
                <select value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} className="field"><option value="">Pilih…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              ) : (
                <input value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} maxLength={40} placeholder={f.placeholder} className="field" aria-invalid={!!vals[f.key] && !fieldOk(f.key)} />
              )}
              {!!vals[f.key] && !fieldOk(f.key) && <span className="mt-1 block normal-case tracking-normal text-danger">Format {f.label} belum sesuai</span>}
            </label>
          ))}
        </div>
        {itemGroups.map((g) => (
          <fieldset key={g}>
            <legend className="mb-2 text-xs font-black uppercase tracking-widest">{g}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {game.items.filter((i) => i.group === g).map((i) => (
                <label key={i.id} className="cursor-pointer border-[3px] bg-surface px-3 py-3 text-sm has-[:checked]:bg-accent has-[:checked]:text-onaccent has-[:checked]:shadow-[4px_4px_0_var(--border)]">
                  <input type="radio" name="item" className="sr-only" checked={itemId === i.id} onChange={() => setItemId(i.id)} />
                  <span className="block font-black">{i.label}{i.bonus > 0 && <b className="ml-1">+{i.bonus}</b>}</span>
                  <span className="font-semibold">{rp(i.price)}</span>
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <button disabled={!valid} onClick={() => setStep(2)} className={`${btn} bg-accent text-onaccent`}>Lanjut →</button>
      </>)}

      {step === 2 && (<>
        <div>
          <p className="text-xs font-black uppercase tracking-widest">Kode voucher</p>
          <div className="flex gap-3">
            <input value={code} onChange={(e) => setCode(e.target.value)} maxLength={20} placeholder="Masukkan kode" className="field" aria-label="Kode voucher" />
            <button onClick={applyVoucher} className="brut brut-hover mt-2 shrink-0 bg-cyan px-4 font-black uppercase text-black">Pakai</button>
          </div>
          {vErr && <p role="alert" className="mt-2 font-bold text-danger">{vErr}</p>}
          {applied && <p className="mt-2 font-bold text-success">✓ {applied}: {vouchers[applied].desc}</p>}
          <div className="mt-3 flex flex-wrap gap-2">
            {Object.entries(vouchers).map(([c, v]) => (
              <button key={c} type="button" title={v.desc} onClick={() => setCode(c)} className="border-[3px] border-dashed bg-surface px-2 py-1 text-xs font-black">{c}</button>
            ))}
          </div>
        </div>
        {groups.map((g) => (
          <fieldset key={g}>
            <legend className="mb-2 text-xs font-black uppercase tracking-widest">{g}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {methods.filter((m) => m.group === g).map((m) => (
                <label key={m.id} className="cursor-pointer border-[3px] bg-surface px-3 py-3 text-sm font-black has-[:checked]:bg-cyan has-[:checked]:text-black has-[:checked]:shadow-[4px_4px_0_var(--border)]">
                  <input type="radio" name="method" className="sr-only" checked={method === m.id} onChange={() => setMethod(m.id)} />{m.label}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <dl className="brut space-y-1 bg-surface2 p-4 font-semibold">
          <div className="flex justify-between"><dt>{item.label}</dt><dd>{rp(q.subtotal)}</dd></div>
          {applied && !q.error && q.discount > 0 && <div className="flex justify-between text-success"><dt>Diskon ({applied})</dt><dd>−{rp(q.discount)}</dd></div>}
          <div className="flex justify-between"><dt>Biaya admin</dt><dd>{rp(q.fee)}</dd></div>
          <div className="flex justify-between border-t-[3px] pt-2 font-display text-3xl"><dt>TOTAL</dt><dd>{rp(q.total)}</dd></div>
        </dl>
        {err && <p role="alert" className="font-bold text-danger">{err}</p>}
        <div className="grid grid-cols-3 gap-3">
          <button onClick={() => setStep(1)} className="brut brut-hover bg-surface font-black uppercase">← Kembali</button>
          <button disabled={busy} onClick={createOrder} className={`${btn} col-span-2 bg-accent text-onaccent`}>{busy ? "Memproses…" : "Buat pesanan"}</button>
        </div>
      </>)}

      {step === 3 && order && (<>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-display text-3xl">{order.invoice}</p>
          {status === "PENDING" && <p className="brut bg-pink px-3 py-1 font-black text-black">Bayar dalam {mm}:{ss}</p>}
        </div>
        <ol className="grid grid-cols-4 gap-2 text-center text-xs font-black uppercase">
          {timeline.map((t, i) => <li key={t} className={`border-[3px] px-1 py-2 ${i <= idx[status] && status !== "FAILED" && status !== "EXPIRED" ? "bg-success text-black" : "bg-surface"}`}>{t}</li>)}
        </ol>
        {(status === "FAILED" || status === "EXPIRED") && <p role="alert" className="brut bg-danger p-3 font-black text-black">{status === "FAILED" ? "Pembayaran gagal (simulasi)." : "Waktu pembayaran habis."}</p>}
        {status === "SUCCESS" && <p className="brut bg-success p-3 font-black text-black">Berhasil! {order.item} dikirim ke {order.account} (simulasi).</p>}

        {status === "PENDING" && (
          <div className="brut space-y-3 bg-surface p-4">
            <p className="text-xs font-black uppercase tracking-widest">{order.instruction.label}</p>
            {order.instruction.kind === "qr" && <div className="flex justify-center"><Qr seed={order.instruction.value} /></div>}
            {order.instruction.kind === "app" && <p className="font-semibold">Kamu akan diarahkan ke aplikasi {order.instruction.value} (simulasi, tidak ada aplikasi yang dibuka).</p>}
            {(order.instruction.kind === "va" || order.instruction.kind === "code") && <p className="break-all font-display text-3xl tracking-wider">{order.instruction.value}</p>}
            <p className="text-sm">Total: <b>{rp(order.breakdown.total)}</b> via {order.method}</p>
            <div className="grid grid-cols-2 gap-3">
              <button onClick={() => setStatus("PAID")} className="brut brut-hover bg-success py-3 font-black uppercase text-black">Simulasi berhasil</button>
              <button onClick={() => setStatus("FAILED")} className="brut brut-hover bg-danger py-3 font-black uppercase text-black">Simulasi gagal</button>
            </div>
          </div>
        )}
        <p className="text-sm text-muted">{order.note}</p>
        {(status === "SUCCESS" || status === "FAILED" || status === "EXPIRED") && <button onClick={reset} className={`${btn} bg-accent text-onaccent`}>{status === "SUCCESS" ? "Beli lagi" : "Coba lagi"}</button>}
      </>)}
    </div>
  );
}
