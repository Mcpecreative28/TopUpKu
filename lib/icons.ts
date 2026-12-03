// Ikon geometris orisinal untuk kartu game (viewBox 48). Dipilih deterministik per slug dari set sesuai genre.
const K = 'stroke="#0B1820" stroke-width="3" stroke-linejoin="round"';
const I: Record<string, string> = {
  gem: `<path d="M24 6l15 9-15 27L9 15z" fill="#fff" ${K}/><path d="M9 15h30M18 15l6 27 6-27M18 15l6-9 6 9" fill="none" stroke="#0B1820" stroke-width="2.5" stroke-linejoin="round"/>`,
  sword: `<path d="M38 8l-20 20-4-4L34 4z" fill="#fff" ${K}/><path d="M12 22l14 14M14 34l-8 8" stroke="#0B1820" stroke-width="4" stroke-linecap="round"/>`,
  leaf: `<path d="M8 38C6 18 20 8 40 8c0 20-10 32-28 30z" fill="#fff" ${K}/><path d="M8 40L28 20" stroke="#0B1820" stroke-width="3" stroke-linecap="round"/>`,
  wheel: `<circle cx="24" cy="24" r="17" fill="#fff" ${K}/><circle cx="24" cy="24" r="5" fill="#0B1820"/><path d="M24 7v12M24 29v12M7 24h12M29 24h12" stroke="#0B1820" stroke-width="3"/>`,
  card: `<rect x="6" y="12" width="24" height="30" rx="4" transform="rotate(-12 18 27)" fill="#fff" ${K}/><rect x="18" y="8" width="24" height="30" rx="4" transform="rotate(10 30 23)" fill="#fff" ${K}/><circle cx="30" cy="23" r="4" fill="#0B1820"/>`,
  moon: `<path d="M32 6a18 18 0 1 0 10 28A15 15 0 0 1 32 6z" fill="#fff" ${K}/><circle cx="36" cy="14" r="2.5" fill="#0B1820"/>`,
  flame: `<path d="M24 5c2 9 14 12 14 25a14 14 0 0 1-28 0c0-7 4-10 7-14 1 4 3 6 5 7-1-7-1-12 2-18z" fill="#fff" ${K}/><path d="M24 26c1 4 6 5 6 10a6 6 0 0 1-12 0c0-3 3-5 6-10z" fill="#FFC83D" ${K}/>`,
  helm: `<path d="M8 30a16 16 0 0 1 32 0v4H8z" fill="#fff" ${K}/><path d="M8 34h32v5H8z" fill="#0B1820"/><path d="M24 14v8" stroke="#0B1820" stroke-width="3" stroke-linecap="round"/>`,
  crew: `<rect x="7" y="22" width="8" height="14" rx="3" fill="#fff" ${K}/><path d="M13 41V18a10 10 0 0 1 20 0v23h-7v-6h-6v6z" fill="#fff" ${K}/><rect x="21" y="14" width="17" height="10" rx="5" fill="#9ADFF5" ${K}/>`,
  mask: `<path d="M10 41V20a14 14 0 0 1 28 0v21l-5-4-4 4-5-4-5 4-4-4z" fill="#fff" ${K}/><circle cx="19" cy="21" r="3" fill="#0B1820"/><circle cx="29" cy="21" r="3" fill="#0B1820"/>`,
  crown: `<path d="M6 36l-1-20 11 9 8-15 8 15 11-9-1 20z" fill="#fff" ${K}/><path d="M8 41h32" stroke="#0B1820" stroke-width="4" stroke-linecap="round"/>`,
  tower: `<path d="M12 42V18H8V8h6v4h4V8h8v4h4V8h6v10h-4v24z" fill="#fff" ${K}/><path d="M20 42v-9a4 4 0 0 1 8 0v9" fill="#0B1820"/>`,
  spark: `<path d="M24 4l5 15 15 5-15 5-5 15-5-15-15-5 15-5z" fill="#fff" ${K}/>`,
  crosshair: `<circle cx="24" cy="24" r="15" fill="#fff" ${K}/><path d="M24 4v12M24 32v12M4 24h12M32 24h12" stroke="#0B1820" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="24" r="3" fill="#0B1820"/>`,
};
const sets: Record<string, string[]> = {
  MOBA: ["sword", "crown", "gem"],
  "Battle Royale": ["helm", "flame", "crosshair"],
  "RPG & Gacha": ["spark", "gem", "crown"],
  FPS: ["crosshair", "mask", "helm"],
  Sports: ["wheel", "card", "tower"],
  "Sandbox & Casual": ["tower", "leaf", "crew", "moon"],
};
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

export const colorFor = (slug: string) => ["#7B5CFF", "#FF6B4A", "#2FB36B", "#3B6FE0", "#F2711C", "#B08A3E", "#14B8A6", "#E0457B"][hash(slug) % 8];
export function iconFor(slug: string, category: string) {
  const list = sets[category] ?? ["gem"];
  return I[list[hash(slug) % list.length]];
}
