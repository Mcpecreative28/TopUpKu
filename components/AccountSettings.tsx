"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase-browser";

export default function AccountSettings({ userId, name }: { userId: string; name: string }) {
  const router = useRouter();
  const sb = browserClient();
  const [n, setN] = useState(name), [pw, setPw] = useState(""), [msg, setMsg] = useState("");
  const cls = "mt-2 w-full border bg-bg px-4 py-3 text-base text-text";
  if (!sb) return null;
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <form className="space-y-3 border bg-surface p-6" onSubmit={async (e) => { e.preventDefault(); const { error } = await sb.from("profiles").update({ name: n }).eq("id", userId); setMsg(error ? "Gagal menyimpan nama" : "Nama disimpan"); router.refresh(); }}>
        <label className="block text-sm font-semibold">Nama tampilan<input value={n} onChange={(e) => setN(e.target.value)} maxLength={40} required className={cls} /></label>
        <button className="border bg-accent px-5 py-2.5 font-bold text-onaccent">Simpan</button>
      </form>
      <form className="space-y-3 border bg-surface p-6" onSubmit={async (e) => { e.preventDefault(); const { error } = await sb.auth.updateUser({ password: pw }); setMsg(error ? error.message : "Password diganti"); setPw(""); }}>
        <label className="block text-sm font-semibold">Password baru<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} minLength={8} required autoComplete="new-password" className={cls} /></label>
        <button className="border bg-accent px-5 py-2.5 font-bold text-onaccent">Ganti password</button>
      </form>
      <div className="flex flex-wrap items-center gap-4 md:col-span-2">
        <button type="button" onClick={async () => { await sb.auth.signOut(); router.push("/"); router.refresh(); }} className="border bg-surface px-5 py-2.5 font-bold">Keluar</button>
        {msg && <p role="status" className="text-sm font-semibold">{msg}</p>}
      </div>
    </div>
  );
}
