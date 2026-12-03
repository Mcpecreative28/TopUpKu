"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase-browser";

export default function Masuk() {
  const router = useRouter();
  const sb = browserClient();
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState("");
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const cls = "mt-2 w-full border bg-bg px-4 py-3 text-base text-text";

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!sb) return;
    setBusy(true); setMsg("");
    const r = mode === "masuk"
      ? await sb.auth.signInWithPassword({ email, password: pw })
      : await sb.auth.signUp({ email, password: pw, options: { data: { name } } });
    setBusy(false);
    if (r.error) return setMsg(r.error.message);
    if (mode === "daftar" && !r.data.session) return setMsg("Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.");
    router.push("/akun"); router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl">{mode === "masuk" ? "Masuk" : "Daftar"}</h1>
      {!sb && <p className="mt-6 border bg-surface2 p-4">Database belum terhubung. Isi NEXT_PUBLIC_SUPABASE_URL dan NEXT_PUBLIC_SUPABASE_ANON_KEY (lihat README).</p>}
      <div className="mt-6 grid grid-cols-2 gap-2">
        {(["masuk", "daftar"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m} className={`border py-2 font-semibold ${mode === m ? "bg-accent text-onaccent" : "bg-surface"}`}>{m === "masuk" ? "Masuk" : "Daftar"}</button>)}
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4 border bg-surface p-6">
        {mode === "daftar" && <label className="block text-sm font-semibold">Nama<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} className={cls} /></label>}
        <label className="block text-sm font-semibold">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={cls} /></label>
        <label className="block text-sm font-semibold">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} autoComplete={mode === "masuk" ? "current-password" : "new-password"} className={cls} /></label>
        <button disabled={busy || !sb} className="w-full border bg-accent py-3 font-bold text-onaccent">{busy ? "Memproses…" : mode === "masuk" ? "Masuk" : "Buat akun"}</button>
        {msg && <p role="alert" className="text-sm font-semibold text-danger">{msg}</p>}
      </form>
    </main>
  );
}
