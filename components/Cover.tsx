// Cover orisinal (geometris) pengganti artwork resmi. Deterministik per slug.
const pairs = [["#ffd60a", "#ff5ca8"], ["#3dd9ff", "#ffd60a"], ["#ff5ca8", "#3dd9ff"], ["#a3e635", "#ff5ca8"], ["#fb923c", "#3dd9ff"], ["#c084fc", "#ffd60a"]];
const hash = (s: string) => { let n = 0; for (const c of s) n = (n * 31 + c.charCodeAt(0)) >>> 0; return n; };

export default function Cover({ slug, ratio = "3/4" }: { slug: string; ratio?: string }) {
  const n = hash(slug);
  const [a, b] = pairs[n % pairs.length];
  const v = (n >>> 3) % 3;
  const st = { stroke: "#000", strokeWidth: 6 };
  return (
    <div className="relative w-full overflow-hidden" style={{ aspectRatio: ratio, background: a }}>
      <svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        {v === 0 && <circle cx="200" cy="150" r="110" fill={b} {...st} />}
        {v === 1 && [0, 1, 2, 3].map((i) => <rect key={i} x={20 + i * 80} y="40" width="50" height="330" fill={b} {...st} transform="skewX(-12)" />)}
        {v === 2 && <polygon points="0,400 300,120 300,400" fill={b} {...st} />}
        <rect x="24" y="24" width="70" height="22" fill="#000" />
      </svg>
    </div>
  );
}
