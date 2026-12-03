import { notFound, redirect } from "next/navigation";
import { hasSupabase, serverClient } from "@/lib/supabase-server";

export const metadata = { title: "Admin — TopUpKu" };
const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export default async function Admin() {
  if (!hasSupabase) redirect("/masuk");
  const sb = await serverClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) redirect("/masuk");
  const { data: me } = await sb.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (me?.role !== "admin") notFound(); // pemeriksaan peran di server; RLS database juga membatasi data

  const [{ data: orders }, { count: users }, { data: reds }] = await Promise.all([
    sb.from("orders").select("invoice, game_name, item_label, total, status, voucher_code, created_at").order("created_at", { ascending: false }).limit(100),
    sb.from("profiles").select("id", { count: "exact", head: true }),
    sb.from("voucher_redemptions").select("code"),
  ]);
  const ok = (orders ?? []).filter((o) => o.status === "SUCCESS");
  const byCode: Record<string, number> = {};
  (reds ?? []).forEach((r) => { byCode[r.code] = (byCode[r.code] ?? 0) + 1; });
  const stats = [["Pengguna", String(users ?? 0)], ["Pesanan (100 terbaru)", String(orders?.length ?? 0)], ["Sukses", String(ok.length)], ["Omzet simulasi", rp(ok.reduce((a, o) => a + o.total, 0))]];

  return (
    <main className="mx-auto max-w-6xl space-y-10 px-4 py-12">
      <h1 className="text-4xl">Dashboard admin</h1>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {stats.map(([a, b]) => <div key={a} className="border bg-surface p-5"><p className="text-sm text-muted">{a}</p><p className="text-2xl font-extrabold">{b}</p></div>)}
      </div>
      <section>
        <h2 className="mb-3 text-2xl">Pemakaian voucher</h2>
        <p className="text-muted">{Object.keys(byCode).length ? Object.entries(byCode).map(([c, n]) => `${c}: ${n}x`).join(" · ") : "Belum ada."}</p>
      </section>
      <section>
        <h2 className="mb-3 text-2xl">Pesanan terbaru</h2>
        <div className="overflow-x-auto border bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="text-muted"><tr>{["Invoice", "Game", "Item", "Total", "Status", "Voucher", "Waktu"].map((h) => <th key={h} className="p-3 font-semibold">{h}</th>)}</tr></thead>
            <tbody>
              {(orders ?? []).map((o) => (
                <tr key={o.invoice} className="border-t"><td className="p-3">{o.invoice}</td><td className="p-3">{o.game_name}</td><td className="p-3">{o.item_label}</td><td className="p-3">{rp(o.total)}</td><td className="p-3 font-bold">{o.status}</td><td className="p-3">{o.voucher_code ?? "-"}</td><td className="p-3">{new Date(o.created_at).toLocaleString("id-ID")}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
