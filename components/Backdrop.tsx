"use client";
import { useEffect, useRef } from "react";

// Debu/koin kecil yang naik pelan. Berhenti saat tab tersembunyi; mati untuk reduced-motion.
export default function Backdrop() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current; if (!cv || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const x = cv.getContext("2d")!; const dpr = Math.min(devicePixelRatio || 1, 1.5);
    let w = 0, h = 0, raf = 0;
    const resize = () => { w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; x.setTransform(dpr, 0, 0, dpr, 0, 0); };
    resize(); addEventListener("resize", resize);
    const n = innerWidth < 640 ? 14 : 34, cols = ["200,255,61", "255,176,32", "85,214,255"];
    const ps = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 2 + 0.6, s: Math.random() * 0.25 + 0.08, c: cols[(Math.random() * 3) | 0], a: Math.random() * 0.35 + 0.1 }));
    const loop = () => {
      x.clearRect(0, 0, w, h);
      for (const p of ps) { p.y -= p.s; p.x += Math.sin(p.y / 60) * 0.15; if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; } x.fillStyle = `rgba(${p.c},${p.a})`; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.283); x.fill(); }
      raf = requestAnimationFrame(loop);
    };
    loop();
    const vis = () => { if (document.hidden) cancelAnimationFrame(raf); else loop(); };
    document.addEventListener("visibilitychange", vis);
    return () => { cancelAnimationFrame(raf); removeEventListener("resize", resize); document.removeEventListener("visibilitychange", vis); };
  }, []);
  return (<><div className="bg-grid" aria-hidden="true" /><canvas ref={ref} className="bg-dust" aria-hidden="true" /></>);
}
