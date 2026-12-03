"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { browserClient } from "@/lib/supabase-browser";

const GH = "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z";

export default function Masuk() {
  const router = useRouter();
  const sb = browserClient();
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [name, setName] = useState(""), [email, setEmail] = useState(""), [pw, setPw] = useState("");
  const [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const cls = "mt-2 w-full border bg-bg px-4 py-3 text-base text-text";
  useEffect(() => { if (location.search.includes("error")) setMsg("Masuk dengan Google/GitHub gagal. Coba lagi atau pakai email."); }, []);

  async function oauth(provider: "google" | "github") {
    if (!sb) return;
    setMsg("");
    const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: `${location.origin}/auth/callback` } });
    if (error) setMsg(error.message);
  }
  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!sb) return;
    setBusy(true); setMsg("");
    const r = mode === "masuk"
      ? await sb.auth.signInWithPassword({ email, password: pw })
      : await sb.auth.signUp({ email, password: pw, options: { data: { name }, emailRedirectTo: `${location.origin}/auth/callback` } });
    setBusy(false);
    if (r.error) return setMsg(r.error.message);
    if (mode === "daftar" && !r.data.session) return setMsg("Pendaftaran berhasil. Cek email untuk konfirmasi, lalu masuk.");
    router.push("/akun"); router.refresh();
  }

  return (
    <main className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-4xl">{mode === "masuk" ? "Masuk" : "Daftar"}</h1>
      {!sb && <p className="mt-6 border bg-surface2 p-4">Database belum terhubung (env Supabase belum terisi).</p>}
      <div className="mt-6 grid gap-3">
        <button type="button" onClick={() => oauth("google")} disabled={!sb} className="flex items-center justify-center gap-3 border bg-surface py-3 font-semibold">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-sm font-extrabold" style={{ color: "#4285F4" }}>G</span>Lanjut dengan Google
        </button>
        <button type="button" onClick={() => oauth("github")} disabled={!sb} className="flex items-center justify-center gap-3 border bg-surface py-3 font-semibold">
          <svg viewBox="0 0 16 16" width="22" height="22" fill="currentColor" aria-hidden="true"><path d={GH} /></svg>Lanjut dengan GitHub
        </button>
      </div>
      <p className="my-5 text-center text-sm text-muted">atau pakai email</p>
      <div className="grid grid-cols-2 gap-2">
        {(["masuk", "daftar"] as const).map((m) => <button key={m} type="button" onClick={() => setMode(m)} aria-pressed={mode === m} className={`border py-2 font-semibold ${mode === m ? "bg-accent text-onaccent" : "bg-surface"}`}>{m === "masuk" ? "Masuk" : "Daftar"}</button>)}
      </div>
      <form onSubmit={submit} className="mt-4 space-y-4 border bg-surface p-6">
        {mode === "daftar" && <label className="block text-sm font-semibold">Nama<input value={name} onChange={(e) => setName(e.target.value)} required maxLength={40} className={cls} /></label>}
        <label className="block text-sm font-semibold">Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoComplete="email" className={cls} /></label>
        <label className="block text-sm font-semibold">Password<input type="password" value={pw} onChange={(e) => setPw(e.target.value)} required minLength={8} autoComplete={mode === "masuk" ? "current-password" : "new-password"} className={cls} /></label>
        <button disabled={busy || !sb} className="w-full border bg-accent py-3 font-bold text-onaccent">{busy ? "Memproses…" : mode === "masuk" ? "Masuk" : "Buat akun"}</button>
        {msg && <p role="alert" className="text-sm font-semibold text-danger">{msg}</p>}
      </form>
    </main>
  );
}
