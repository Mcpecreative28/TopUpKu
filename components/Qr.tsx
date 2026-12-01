// QR dummy deterministik. BUKAN QR sungguhan dan tidak bisa dipindai.
export default function Qr({ seed }: { seed: string }) {
  const n = 25;
  let s = 0;
  for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; };
  const cells: React.ReactNode[] = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const fx = x < 7 ? x : x >= n - 7 ? x - (n - 7) : -1;
    const fy = y < 7 ? y : y >= n - 7 ? y - (n - 7) : -1;
    let on: boolean;
    if (fx >= 0 && fy >= 0 && !(x >= 7 && y >= 7) && (x < 7 || y < 7)) { const r = Math.max(Math.abs(fx - 3), Math.abs(fy - 3)); on = r === 3 || r <= 1; }
    else on = rnd() > 0.5;
    if (on) cells.push(<rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" />);
  }
  return (
    <svg viewBox={`-2 -2 ${n + 4} ${n + 4}`} shapeRendering="crispEdges" role="img" aria-label="QR dummy, tidak bisa dipindai" className="h-56 w-56 border-[3px] border-black bg-white">
      <g fill="#000">{cells}</g>
    </svg>
  );
}
