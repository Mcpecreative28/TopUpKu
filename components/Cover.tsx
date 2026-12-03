const cols = ["#7B5CFF", "#FF6B4A", "#2FB36B", "#3B6FE0", "#F2711C", "#B08A3E", "#14B8A6", "#E0457B"];
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

// Cover orisinal: gradien warna + ikon geometris. Deterministik per slug.
export default function Cover({ slug, ratio = "3/4" }: { slug: string; ratio?: string }) {
  const n = hash(slug);
  const c = cols[n % cols.length];
  const v = (n >>> 3) % 3;
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio, background: `linear-gradient(155deg, ${c}, color-mix(in srgb, ${c} 25%, #050b0e))` }}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMaxYMin slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <g fill="#fff" fillOpacity=".2" stroke="#fff" strokeOpacity=".5" strokeWidth="4" strokeLinejoin="round">
          {v === 0 && <polygon points="210,30 285,105 210,240 135,105" />}
          {v === 1 && <><circle cx="215" cy="125" r="90" /><circle cx="215" cy="125" r="48" /></>}
          {v === 2 && <path d="M215 25l78 30v72c0 56-36 96-78 112-42-16-78-56-78-112V55z" />}
        </g>
      </svg>
    </div>
  );
}
