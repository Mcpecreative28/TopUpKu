import { colorFor, iconFor } from "@/lib/icons";

// Kartu poster 4:5: gradien warna + ikon putih di kanan atas (gaya Loket Koin). Semua orisinal.
export default function Cover({ slug, category, ratio = "4/5" }: { slug: string; category: string; ratio?: string }) {
  const c = colorFor(slug);
  return (
    <div style={{ position: "relative", width: "100%", aspectRatio: ratio, overflow: "hidden", background: `linear-gradient(155deg, ${c}, color-mix(in srgb, ${c} 25%, #050b0e))` }}>
      <svg viewBox="0 0 48 48" aria-hidden="true" style={{ position: "absolute", right: "-8%", top: "4%", width: "78%", height: "auto", filter: "drop-shadow(0 6px 10px rgba(0,0,0,.3))", transition: "transform .5s cubic-bezier(.2,.8,.2,1)" }} dangerouslySetInnerHTML={{ __html: iconFor(slug, category) }} />
    </div>
  );
}
