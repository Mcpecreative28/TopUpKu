const pairs = [["#ec2a7f", "#ffd60a"], ["#22d3ee", "#ffffff"], ["#a3e635", "#111111"], ["#fb923c", "#ffe27a"], ["#a78bfa", "#bef264"], ["#ef4444", "#fff4d6"]];
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

// Cover orisinal (geometris) pengganti artwork resmi. Deterministik per slug.
export default function Cover({ slug, ratio = "3/4" }: { slug: string; ratio?: string }) {
  const n = hash(slug);
  const [a, b] = pairs[n % pairs.length];
  const v = (n >>> 3) % 3;
  const s = { stroke: "#111", strokeWidth: 6 };
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio, background: b }}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {v === 0 && <circle cx="200" cy="150" r="110" fill={a} {...s} />}
        {v === 1 && [0, 1, 2, 3].map((i) => <rect key={i} x={-40 + i * 90} y="-20" width="50" height="460" fill={a} transform="skewX(-18)" {...s} />)}
        {v === 2 && <polygon points="0,400 300,100 300,400" fill={a} {...s} />}
        <rect x="24" y="24" width="70" height="28" fill="#fff" {...s} />
      </svg>
    </div>
  );
}
