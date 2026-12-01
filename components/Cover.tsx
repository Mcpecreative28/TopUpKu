// Cover orisinal (geometris) sebagai pengganti artwork resmi. Deterministik per slug.
const pairs = [["#c6ff1a", "#12100e"], ["#ff5a1f", "#1c1a17"], ["#ff3b30", "#f1ebe0"], ["#2dd4bf", "#12100e"], ["#fbbf24", "#1c1a17"], ["#f472b6", "#12100e"]];
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

export default function Cover({ slug, ratio = "3/4" }: { slug: string; ratio?: string }) {
  const n = hash(slug);
  const [a, b] = pairs[n % pairs.length];
  const v = (n >>> 3) % 3;
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio, background: b }}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {v === 0 && <circle cx="210" cy="140" r="130" fill={a} />}
        {v === 1 && [0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-60 + i * 70} y="-20" width="28" height="460" fill={a} transform="skewX(-18)" />)}
        {v === 2 && <polygon points="0,400 300,110 300,400" fill={a} />}
        <rect x="20" y="20" width="60" height="6" fill={a} />
      </svg>
    </div>
  );
}
