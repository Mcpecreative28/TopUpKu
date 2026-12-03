"use client";
import { useEffect } from "react";
import gsap from "gsap";
import { duck, sfx } from "@/lib/audio";

function confetti() {
  const c = document.createElement("canvas");
  const dpr = Math.min(devicePixelRatio || 1, 2);
  c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:200";
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  document.body.appendChild(c);
  const x = c.getContext("2d")!; x.scale(dpr, dpr);
  const cols = ["#C8FF3D", "#FFB020", "#FF5C45", "#55D6FF", "#ffffff"];
  const ps = Array.from({ length: 130 }, () => ({ x: innerWidth / 2, y: innerHeight * 0.4, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 14 - 4, r: Math.random() * 6 + 3, c: cols[(Math.random() * 5) | 0], a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4 }));
  let t = 0;
  const step = () => {
    t++; x.clearRect(0, 0, innerWidth, innerHeight);
    ps.forEach((p) => { p.vy += 0.35; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6); x.restore(); });
    if (t < 150) requestAnimationFrame(step); else c.remove();
  };
  step();
}

// Efek global lewat delegasi event (tanpa listener per kartu): progres scroll, reveal, hitung naik, tilt+spotlight, magnetik, suara, konfeti.
export default function Fx() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = matchMedia("(pointer: fine)").matches;
    const undo: (() => void)[] = [];
    const on = <K extends keyof WindowEventMap>(t: K, f: (e: WindowEventMap[K]) => void, o?: AddEventListenerOptions) => { addEventListener(t, f, o); undo.push(() => removeEventListener(t, f, o)); };

    const bar = document.getElementById("prog"); let raf = 0;
    on("scroll", () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; const h = document.documentElement; if (bar) bar.style.transform = `scaleX(${h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)})`; }); }, { passive: true });

    if (!reduce) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.1 });
      document.querySelectorAll("main > section, .strip .box, .how .box, details.box").forEach((el) => { el.classList.add("rv"); io.observe(el); });
      undo.push(() => io.disconnect());
    }
    const cio = new IntersectionObserver((es) => es.forEach((e) => {
      if (!e.isIntersecting) return;
      const el = e.target as HTMLElement, to = Number(el.dataset.to || 0); cio.unobserve(el);
      if (reduce) return;
      const o = { v: 0 }; gsap.to(o, { v: to, duration: 1.4, ease: "power2.out", onUpdate: () => { el.textContent = String(Math.round(o.v)); } });
    }), { threshold: 0.5 });
    document.querySelectorAll<HTMLElement>("[data-to]").forEach((el) => cio.observe(el));
    undo.push(() => cio.disconnect());

    if (fine) {
      const glow = document.getElementById("cglow"); let gx = 0, gy = 0, graf = 0;
      on("pointermove", (e) => {
        gx = e.clientX; gy = e.clientY;
        if (glow && !graf) { glow.classList.add("on"); graf = requestAnimationFrame(() => { graf = 0; glow.style.transform = `translate3d(${gx}px,${gy}px,0)`; }); }
        const t = e.target as HTMLElement;
        const card = t.closest<HTMLElement>(".game, .box");
        if (card) {
          const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
          card.style.setProperty("--mx", x + "px"); card.style.setProperty("--my", y + "px");
          if (!reduce && card.classList.contains("game")) { card.style.setProperty("--ry", ((x / r.width - 0.5) * 8).toFixed(2) + "deg"); card.style.setProperty("--rx", ((0.5 - y / r.height) * 8).toFixed(2) + "deg"); }
        }
        const btn = t.closest<HTMLElement>(".btn:not(.alt)");
        if (btn && !reduce) { const r = btn.getBoundingClientRect(); btn.style.setProperty("--tx", ((e.clientX - (r.left + r.width / 2)) * 0.12).toFixed(1) + "px"); btn.style.setProperty("--ty", ((e.clientY - (r.top + r.height / 2)) * 0.18).toFixed(1) + "px"); }
      }, { passive: true });
      on("pointerout", (e) => {
        const t = e.target as HTMLElement;
        const g = t.closest<HTMLElement>(".game"); if (g) { g.style.setProperty("--rx", "0deg"); g.style.setProperty("--ry", "0deg"); }
        const b = t.closest<HTMLElement>(".btn"); if (b) { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); }
      });
    }

    on("pointerdown", (e) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>("button,a,summary,label");
      if (!t || t.id === "snd") return;
      sfx(t.matches(".pk") ? "coin" : t.matches(".game,.py,.chip,label") ? "select" : "click");
    });

    const dmo = new MutationObserver((ms) => ms.forEach((m) => { const d = m.target as HTMLDialogElement; if (d.open) { duck(true); sfx("open"); } else duck(false); }));
    document.querySelectorAll("dialog").forEach((d) => dmo.observe(d, { attributes: true, attributeFilter: ["open"] }));
    undo.push(() => dmo.disconnect());

    const onPay = (e: Event) => {
      const st = (e as CustomEvent<string>).detail;
      if (st === "PAID") sfx("coin");
      else if (st === "SUCCESS") { sfx("success"); if (!reduce) confetti(); }
      else if (st === "FAILED" || st === "EXPIRED") sfx("error");
    };
    addEventListener("tk:pay", onPay); undo.push(() => removeEventListener("tk:pay", onPay));
    return () => undo.forEach((f) => f());
  }, []);

  return (<><div id="prog" className="prog" aria-hidden="true" /><div id="cglow" className="cglow" aria-hidden="true" /></>);
}
