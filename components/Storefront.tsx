"use client";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { games, categories, type Game } from "@/lib/catalog";
import { groups, methods, quote, vouchers } from "@/lib/payments";
import Cover from "./Cover";
import PaymentPanel, { type Order } from "./PaymentPanel";

const rp = (n: number) => `Rp ${Math.round(n).toLocaleString("id-ID")}`;
const reduce = () => typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
const pyInfo: Record<string, { d: string; ic: string }> = {
  QRIS: { d: "Semua e-wallet dan m-banking", ic: '<rect x="5" y="5" width="9" height="9" rx="2"/><rect x="18" y="5" width="9" height="9" rx="2"/><rect x="5" y="18" width="9" height="9" rx="2"/><path d="M18 18h4v4h-4zM24 24h3v3h-3z"/>' },
  "E-Wallet": { d: "GoPay, DANA, OVO, dan lainnya", ic: '<rect x="4" y="8" width="24" height="17" rx="4"/><path d="M4 13h24"/><circle cx="22" cy="19" r="1.6"/>' },
  "Virtual Account": { d: "Transfer dari bank apa saja", ic: '<path d="M4 12L16 5l12 7z"/><path d="M7 14v9M13 14v9M19 14v9M25 14v9M4 26h24"/>' },
  Minimarket: { d: "Tunjukkan kode ke kasir", ic: '<path d="M5 12h22l-2-6H7zM7 12v14h18V12"/><path d="M13 26v-8h6v8"/>' },
};
const art = ["mobile-legends-bang-bang", "pubg-mobile", "free-fire"].map((s) => games.find((g) => g.slug === s)!);
const feeText = (g: string) => { const m = methods.find((x) => x.group === g)!; return m.pct ? `admin ${m.pct}%` : `admin ${rp(m.flat ?? 0)}`; };

export default function Storefront() {
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Semua");
  const [game, setGame] = useState<Game>(games[0]);
  const [itemId, setItemId] = useState("");
  const [vals, setVals] = useState<Record<string, string>>({});
  const [pg, setPg] = useState("");
  const [mid, setMid] = useState("");
  const [code, setCode] = useState("");
  const [applied, setApplied] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [order, setOrder] = useState<Order | null>(null);
  const [shown, setShown] = useState(0);
  const dlg = useRef<HTMLDialogElement>(null);
  const tv = useRef({ v: 0 });
  const ready = useRef(false);

  function pick(g: Game, scroll: boolean) {
    setGame(g); setItemId("");
    let v: Record<string, string> = {};
    try { v = JSON.parse(localStorage.getItem("acc-" + g.slug) || "{}"); } catch {}
    setVals(v);
    if (scroll) setTimeout(() => document.getElementById("beli")?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth" }), 30);
  }
  // simpan ID terakhir per game di browser (dideklarasikan sebelum efek mount agar tidak menimpa data tersimpan)
  useEffect(() => { if (!ready.current) return; try { localStorage.setItem("acc-" + game.slug, JSON.stringify(vals)); } catch {} }, [vals, game.slug]);
  useEffect(() => {
    const g = games.find((x) => x.slug === new URLSearchParams(location.search).get("game"));
    pick(g ?? games[0], false);
    if (g) setTimeout(() => document.getElementById("beli")?.scrollIntoView(), 300);
    ready.current = true;
  }, []);
  useEffect(() => { if (order && dlg.current && !dlg.current.open) dlg.current.showModal(); }, [order]);

  const item = game.items.find((i) => i.id === itemId);
  const qq = item && mid ? quote(item.price, mid, applied || undefined) : null;
  const total = qq ? qq.total : item ? item.price : 0;
  useEffect(() => {
    if (reduce()) { setShown(total); return; }
    const t = gsap.to(tv.current, { v: total, duration: 0.35, ease: "power2.out", onUpdate: () => setShown(tv.current.v) });
    return () => { t.kill(); };
  }, [total]);

  const fieldOk = (k: string) => { const f = game.fields.find((x) => x.key === k)!; const v = (vals[k] ?? "").trim(); return f.options ? f.options.includes(v) : new RegExp(f.pattern ?? "^$").test(v); };
  const idOk = game.ready && game.fields.every((f) => fieldOk(f.key));
  const badField = game.fields.find((f) => !!(vals[f.key] ?? "").trim() && !fieldOk(f.key));
  const pq = applied && item ? quote(item.price, mid || "qris", applied) : null;
  const perr = !!pq?.voucherError;
  const pmsg = !applied ? "" : !item ? "Kode disimpan. Pilih nominal dulu." : pq?.voucherError || `Promo ${applied} dipakai.`;
  const miss: [string, string][] = [];
  if (!idOk) miss.push(["fields", "isi data akun"]);
  if (!item) miss.push(["pks", "pilih nominal"]);
  if (!mid) miss.push(["pys", "pilih cara bayar"]);
  if (perr) miss.push(["promo", "perbaiki kode promo"]);
  const hlp = !game.ready ? "Game ini belum bisa dipesan." : miss.length ? `Tinggal: ${miss.map((m) => m[1]).join(", ")}.` : "Semua sudah lengkap. Cek ringkasan lalu bayar.";

  async function pay() {
    if (miss.length) { document.getElementById(miss[0][0])?.scrollIntoView({ behavior: reduce() ? "auto" : "smooth", block: "center" }); return; }
    setBusy(true); setErr("");
    try {
      const r = await fetch("/api/order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ gameSlug: game.slug, itemId, fields: vals, payment: mid, voucher: applied || undefined, idempotencyKey: crypto.randomUUID() }) });
      const d = await r.json();
      if (!r.ok) setErr(d.error ?? "Gagal membuat pesanan"); else setOrder(d as Order);
    } catch { setErr("Koneksi bermasalah"); }
    setBusy(false);
  }

  const list = games.filter((g) => (cat === "Semua" || g.category === cat) && g.name.toLowerCase().includes(q.trim().toLowerCase()));
  const groupsOf = [...new Set(game.items.map((i) => i.group))];
  const sub = pg ? methods.filter((m) => m.group === pg) : [];

  return (
    <>
      <div className="hero"><div className="wrap">
        <div>
          <h1>Top up game, selesai sebelum kopimu dingin.</h1>
          <p>Pilih game, isi ID, bayar. Harga akhir sudah kelihatan sebelum kamu menekan tombol bayar, tanpa biaya tersembunyi.</p>
          <label className="search box">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M16 16l5 5" /></svg>
            <span className="sr">Cari game</span>
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={40} placeholder="Cari nama game" autoComplete="off" />
          </label>
          <div className="trust">
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M13 3L5 14h6l-1 7 8-11h-6z" /></svg>Proses cepat</span>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M8.5 12l2.5 2.5L16 9.5" /></svg>Tanpa password</span>
            <span><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>Bantuan 24 jam</span>
          </div>
        </div>
        <div className="art" aria-hidden="true">
          {art.map((g, i) => <div key={g.slug} className={`ft ft${i}`}><Cover slug={g.slug} category={g.category} /></div>)}
        </div>
      </div></div>

      <section id="game" className="sec"><div className="wrap">
        <h2>Pilih game</h2>
        <div className="chips" role="group" aria-label="Filter genre">
          {["Semua", ...categories].map((c) => <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c}</button>)}
        </div>
        <div className="games">
          {list.map((g) => (
            <button key={g.slug} type="button" className="game" aria-pressed={g.slug === game.slug} onClick={() => pick(g, true)}>
              <div className="cv"><Cover slug={g.slug} category={g.category} /></div>
              <b>{g.name}</b>
              <small>{g.ready ? `mulai ${rp(Math.min(...g.items.map((i) => i.price)))}` : "Segera"}</small>
            </button>
          ))}
          {list.length === 0 && <p className="empty">Game tidak ditemukan. Coba kata kunci lain.</p>}
        </div>
      </div></section>

      <section id="beli" className="sec"><div className="wrap">
        <h2>Top up {game.name}</h2>
        <div className="flow">
          <div className="steps">
            {!game.ready ? (
              <div className="st box"><p className="help" style={{ fontSize: "1rem" }}>Data akun dan daftar nominal untuk game ini sedang disiapkan, jadi belum bisa dipesan. Coba game lain.</p></div>
            ) : (
              <>
                <div className="st box">
                  <h3><i>1</i>Masukkan data akun</h3>
                  <div className="fields" id="fields" style={{ gridTemplateColumns: game.fields.length > 1 ? "2fr 1fr" : "1fr" }}>
                    {game.fields.map((f) => (
                      <div key={f.key}>
                        <label htmlFor={`f-${f.key}`}>{f.label}</label>
                        {f.options ? (
                          <select id={`f-${f.key}`} value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })}>
                            <option value="">Pilih…</option>{f.options.map((o) => <option key={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input id={`f-${f.key}`} value={vals[f.key] ?? ""} onChange={(e) => setVals({ ...vals, [f.key]: e.target.value })} maxLength={40} autoComplete="off" placeholder={f.placeholder} />
                        )}
                      </div>
                    ))}
                  </div>
                  <p className={`msg ${badField ? "err" : idOk ? "ok" : ""}`} aria-live="polite">{badField ? `${badField.label} belum sesuai format.` : idOk ? "Format data akun sesuai." : ""}</p>
                </div>

                <div className="st box">
                  <h3><i>2</i>Pilih nominal</h3>
                  <div id="pks">
                    {groupsOf.map((gr) => (
                      <div key={gr} style={{ marginBottom: "1rem" }}>
                        {groupsOf.length > 1 && <p className="glabel">{gr}</p>}
                        <div className="pks">
                          {game.items.filter((i) => i.group === gr).map((i) => (
                            <button key={i.id} type="button" className="pk" aria-pressed={itemId === i.id} onClick={() => setItemId(i.id)}>
                              <span><b>{i.label}</b><small>{i.bonus ? `+ bonus ${i.bonus}` : "tanpa bonus"}</small></span>
                              <b>{rp(i.price)}</b>
                            </button>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="st box">
                  <h3><i>3</i>Pilih cara bayar</h3>
                  <div className="pys" id="pys">
                    {groups.map((g) => (
                      <button key={g} type="button" className="py" aria-pressed={pg === g} onClick={() => { setPg(g); setMid(methods.find((m) => m.group === g)!.id); }}>
                        <svg viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" dangerouslySetInnerHTML={{ __html: pyInfo[g].ic }} />
                        <span className="t"><b>{g === "QRIS" ? "QRIS" : g === "E-Wallet" ? "Dompet digital" : g === "Virtual Account" ? "Virtual account" : "Minimarket"}</b><br /><small>{pyInfo[g].d} · {feeText(g)}</small></span>
                      </button>
                    ))}
                  </div>
                  {sub.length > 1 && (
                    <div className="chips" style={{ marginTop: ".9rem", marginBottom: 0 }} role="group" aria-label="Pilih provider">
                      {sub.map((m) => <button key={m.id} type="button" className="chip" aria-pressed={mid === m.id} onClick={() => setMid(m.id)}>{m.name}</button>)}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          <aside className="sum box" aria-label="Ringkasan pesanan">
            <h3>Ringkasan</h3>
            <dl>
              <dt>Game</dt><dd>{game.name}</dd>
              <dt>Item</dt><dd>{item ? `${item.label}${item.bonus ? ` +${item.bonus}` : ""}` : "Belum dipilih"}</dd>
              <dt>Harga</dt><dd>{rp(item?.price ?? 0)}</dd>
              <dt>Biaya admin</dt><dd>{rp(qq?.fee ?? 0)}</dd>
              {qq && qq.discount > 0 && <><dt>Promo</dt><dd>- {rp(qq.discount)}</dd></>}
            </dl>
            <div className="tot"><span>Total</span><span>{rp(shown)}</span></div>
            <form className="promo" id="promo" onSubmit={(e) => { e.preventDefault(); setApplied(code.trim().toUpperCase()); }}>
              <input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} maxLength={20} placeholder="Kode promo" aria-label="Kode promo" autoComplete="off" />
              <button className="btn alt" type="submit">Pakai</button>
            </form>
            <p className={`msg ${perr ? "err" : pmsg ? "ok" : ""}`} aria-live="polite" style={{ marginTop: ".4rem" }}>{pmsg}</p>
            <div className="chips" style={{ marginBottom: 0 }}>
              {vouchers.map((v) => <button key={v.code} type="button" className="chip" title={v.desc} onClick={() => { setCode(v.code); setApplied(v.code); }}>{v.code}</button>)}
            </div>
            <button className="btn pay" type="button" aria-disabled={miss.length > 0 || !game.ready || busy} onClick={() => game.ready && pay()}>{busy ? "Memproses…" : "Bayar sekarang"}</button>
            {err && <p className="msg err" role="alert">{err}</p>}
            <p className="help">{hlp}</p>
            <p className="help">Promo butuh akun dan tiap kode hanya bisa dipakai 1x per akun.</p>
          </aside>
        </div>
      </div></section>

      <div className="bar">
        <div><small>Total</small><b>{rp(shown)}</b></div>
        <button className="btn pay" type="button" aria-disabled={miss.length > 0 || !game.ready || busy} onClick={() => game.ready && pay()}>{busy ? "Memproses…" : "Bayar sekarang"}</button>
      </div>

      <dialog ref={dlg} onClose={() => setOrder(null)} aria-labelledby="dt">
        {order && (
          <>
            <div className="dhead"><h3 id="dt">Pembayaran</h3><button type="button" className="x" aria-label="Tutup" onClick={() => dlg.current?.close()}>×</button></div>
            <PaymentPanel order={order} onReset={() => { dlg.current?.close(); setItemId(""); setPg(""); setMid(""); setApplied(""); setCode(""); }} />
          </>
        )}
      </dialog>
    </>
  );
}
