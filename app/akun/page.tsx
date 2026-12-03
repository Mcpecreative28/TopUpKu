import { redirect } from "next/navigation";
import Link from "next/link";
import { hasSupabase, serverClient } from "@/lib/supabase-server";
import AccountSettings from "@/components/AccountSettings";

export const metadata = { title: "Akun — TopUpKu" };
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export default async function Akun() {
  if (!hasSupabase) redirect("/masuk");
  const sb = await serverClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/masuk");
  const { data: profile } = await sb.from("profiles").select("name, role").eq("id", user.id).maybeSingle();
  const { data: orders } = await sb.from("orders").select("invoice, game_name, item_label, total, status, voucher_code, created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
  const { data: used } = await sb.from("voucher_redemptions").select("code").eq("user_id", user.id);

  return (
    <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><p className="text-sm text-muted">{user.email}</p><h1 className="text-4xl">Halo, {profile?.name ?? "gamer"}</h1></div>
        <div className="flex gap-2">
          <span className="border bg-surface2 px-3 py-1 text-sm font-bold">{profile?.role === "admin" ? "Admin" : "User"}</span>
          {profile?.role === "admin" && <Link href="/admin" className="rounded-full bg-accent px-4 py-1 text-sm font-bold text-onaccent">Buka admin</Link>}
        </div>
      </div>

      <section>
        <h2 className="mb-4 text-2xl">Riwayat pesanan</h2>
        {orders?.length ? (
          <ul className="space-y-3">
            {orders.map((o) => (
              <li key={o.invoice} className="flex flex-wrap items-center justify-between gap-2 border bg-surface p-4">
                <div><p className="font-bold">{o.game_name} · {o.item_label}</p><p className="text-sm text-muted">{o.invoice} · {new Date(o.created_at).toLocaleString("id-ID")}{o.voucher_code ? ` · voucher ${o.voucher_code}` : ""}</p></div>
                <div className="text-right"><p className="font-extrabold">{rp(o.total)}</p><p className="text-xs font-bold text-muted">{o.status}</p></div>
              </li>
            ))}
          </ul>
        ) : <p className="border bg-surface p-6 text-muted">Belum ada pesanan. <Link href="/#game" className="font-bold underline">Top up sekarang</Link></p>}
      </section>

      <section>
        <h2 className="mb-2 text-2xl">Voucher terpakai</h2>
        <p className="text-muted">{used?.length ? used.map((u) => u.code).join(", ") : "Belum ada. Tiap kode hanya bisa dipakai 1x per akun."}</p>
      </section>

      <section><h2 className="mb-4 text-2xl">Pengaturan akun</h2><AccountSettings userId={user.id} name={profile?.name ?? ""} /></section>
    </main>
  );
}
