"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { browserClient } from "@/lib/supabase-browser";

export default function AuthNav() {
  const [s, setS] = useState<{ inn: boolean; admin: boolean } | null>(null);
  useEffect(() => {
    const sb = browserClient();
    if (!sb) { setS({ inn: false, admin: false }); return; }
    sb.auth.getUser().then(async ({ data }) => {
      if (!data.user) { setS({ inn: false, admin: false }); return; }
      const { data: p } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      setS({ inn: true, admin: p?.role === "admin" });
    });
  }, []);
  if (!s) return <span className="h-10 w-16" />;
  const cls = "rounded-xl px-3 py-2 hover:bg-surface";
  return s.inn ? (
    <>{s.admin && <Link href="/admin" className={cls}>Admin</Link>}<Link href="/akun" className="rounded-full bg-accent px-4 py-2 font-semibold text-onaccent">Akun</Link></>
  ) : <Link href="/masuk" className="rounded-full bg-accent px-4 py-2 font-semibold text-onaccent">Masuk</Link>;
}
