"use client";
import { useEffect, useRef, useState } from "react";

// Musik latar tenang: dibangkitkan langsung di browser (Web Audio), tanpa file audio, jadi tanpa masalah hak cipta.
const chords = [[130.81, 196, 246.94, 329.63], [110, 164.81, 220, 261.63], [87.31, 130.81, 174.61, 220], [98, 146.83, 196, 246.94]];
type Eng = { ctx: AudioContext; master: GainNode; timer: number };

export default function Ambient() {
  const [on, setOn] = useState(false);
  const eng = useRef<Eng | null>(null);

  function start() {
    const ctx = new AudioContext();
    const master = ctx.createGain();
    master.gain.setValueAtTime(0, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 3);
    const lp = ctx.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 900;
    const len = ctx.sampleRate * 3, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    const conv = ctx.createConvolver(); conv.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.6;
    lp.connect(master); lp.connect(conv); conv.connect(wet); wet.connect(master); master.connect(ctx.destination);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lg = ctx.createGain(); lg.gain.value = 300; lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    let i = 0;
    const play = () => {
      const t = ctx.currentTime;
      chords[i++ % chords.length].forEach((f, k) => {
        const o = ctx.createOscillator(); o.type = k % 2 ? "triangle" : "sine"; o.frequency.value = f;
        const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.18, t + 2.5); g.gain.linearRampToValueAtTime(0, t + 7.5);
        o.connect(g); g.connect(lp); o.start(t); o.stop(t + 8);
      });
    };
    play();
    eng.current = { ctx, master, timer: window.setInterval(play, 6000) };
    setOn(true);
  }
  function stop() {
    const e = eng.current; if (!e) return;
    clearInterval(e.timer);
    e.master.gain.cancelScheduledValues(e.ctx.currentTime);
    e.master.gain.linearRampToValueAtTime(0, e.ctx.currentTime + 1);
    setTimeout(() => e.ctx.close(), 1200);
    eng.current = null; setOn(false);
  }
  useEffect(() => {
    const vis = () => { const c = eng.current?.ctx; if (c) { if (document.hidden) c.suspend(); else c.resume(); } };
    document.addEventListener("visibilitychange", vis);
    return () => { document.removeEventListener("visibilitychange", vis); const e = eng.current; if (e) { clearInterval(e.timer); e.ctx.close(); } };
  }, []);

  return (
    <button onClick={() => (on ? stop() : start())} aria-pressed={on} aria-label={on ? "Matikan musik latar" : "Nyalakan musik latar tenang"}
      className="grid h-10 w-10 place-items-center border bg-surface">
      <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />{!on && <path d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
