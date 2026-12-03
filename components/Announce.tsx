"use client";
import { useEffect, useState } from "react";

export default function Announce() {
  const [open, setOpen] = useState(false);
  useEffect(() => { try { setOpen(localStorage.getItem("tk-ann") !== "1"); } catch { setOpen(true); } }, []);
  if (!open) return null;
  return (
    <div className="ann" role="status">
      <span><b>Demo tugas sekolah</b> · coba kode <b>HEMAT10</b> · semua pembayaran hanya simulasi</span>
      <button type="button" aria-label="Tutup pengumuman" onClick={() => { setOpen(false); try { localStorage.setItem("tk-ann", "1"); } catch {} }}>×</button>
    </div>
  );
}
