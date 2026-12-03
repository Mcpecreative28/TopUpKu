"use client";
import { useEffect, useRef, useState } from "react";
import { getAnalyser, setSfx, startMusic, stopMusic } from "@/lib/audio";

// Tombol suara: musik latar tenang + efek suara + visualizer kecil. Pilihan disimpan, mulai setelah klik pertama.
export default function Ambient() {
  const [on, setOn] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const save = (v: string) => { try { localStorage.setItem("tk-sound", v); } catch {} };
  const enable = () => { setSfx(true); startMusic(); setOn(true); save("1"); };
  const disable = () => { setSfx(false); stopMusic(); setOn(false); save("0"); };

  useEffect(() => {
    let stored = false;
    try { stored = localStorage.getItem("tk-sound") === "1"; } catch {}
    if (!stored) return;
    const go = (e: Event) => { if ((e.target as HTMLElement).closest("#snd")) return; removeEventListener("pointerdown", go); enable(); };
    addEventListener("pointerdown", go);
    return () => removeEventListener("pointerdown", go);
  }, []);

  useEffect(() => {
    if (!on) return;
    let raf = 0; const buf = new Uint8Array(64);
    const tick = () => {
      const a = getAnalyser();
      if (a) { a.getByteFrequencyData(buf); bars.current.forEach((el, i) => { if (el) el.style.transform = `scaleY(${Math.max(0.2, Math.min(1, (buf[i * 2 + 1] / 255) * 2.4))})`; }); }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [on]);

  return (
    <button id="snd" onClick={() => (on ? disable() : enable())} aria-pressed={on} aria-label={on ? "Matikan suara dan musik" : "Nyalakan suara dan musik tenang"} className="grid h-10 w-10 place-items-center border bg-surface">
      {on ? (
        <span aria-hidden="true" style={{ display: "flex", alignItems: "flex-end", gap: 2, height: 16 }}>
          {[0, 1, 2, 3].map((i) => <span key={i} ref={(el) => { bars.current[i] = el; }} style={{ width: 3, height: 16, background: "currentColor", borderRadius: 2, transformOrigin: "bottom", transform: "scaleY(.3)", transition: "transform .08s linear" }} />)}
        </span>
      ) : (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" /><path d="M3 3l18 18" /></svg>
      )}
    </button>
  );
}
