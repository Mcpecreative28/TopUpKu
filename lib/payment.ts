// Semua dummy. Server tetap penentu harga akhir (lihat app/api/order/route.ts).
export type Method = { id: string; label: string; group: "QRIS" | "E-Wallet" | "Virtual Account" | "Minimarket"; fee: number; pct: number; prefix?: string };
export type Voucher = { desc: string; type: "pct" | "flat" | "fee"; value: number; max?: number; min: number };

export const rp = (n: number) => `Rp${n.toLocaleString("id-ID")}`;

export const methods: Method[] = [
  { id: "qris", label: "QRIS", group: "QRIS", fee: 0, pct: 0.7 },
  { id: "gopay", label: "GoPay", group: "E-Wallet", fee: 0, pct: 2 },
  { id: "ovo", label: "OVO", group: "E-Wallet", fee: 0, pct: 2 },
  { id: "dana", label: "DANA", group: "E-Wallet", fee: 0, pct: 1.5 },
  { id: "shopeepay", label: "ShopeePay", group: "E-Wallet", fee: 0, pct: 2 },
  { id: "linkaja", label: "LinkAja", group: "E-Wallet", fee: 0, pct: 1.5 },
  { id: "va-bca", label: "BCA VA", group: "Virtual Account", fee: 4000, pct: 0, prefix: "70012" },
  { id: "va-bni", label: "BNI VA", group: "Virtual Account", fee: 4000, pct: 0, prefix: "8810" },
  { id: "va-bri", label: "BRI VA", group: "Virtual Account", fee: 4000, pct: 0, prefix: "26215" },
  { id: "va-mandiri", label: "Mandiri VA", group: "Virtual Account", fee: 4000, pct: 0, prefix: "88608" },
  { id: "va-permata", label: "Permata VA", group: "Virtual Account", fee: 4000, pct: 0, prefix: "8625" },
  { id: "alfamart", label: "Alfamart", group: "Minimarket", fee: 2500, pct: 0 },
  { id: "indomaret", label: "Indomaret", group: "Minimarket", fee: 2500, pct: 0 },
];
export const groups = ["QRIS", "E-Wallet", "Virtual Account", "Minimarket"] as const;

export const vouchers: Record<string, Voucher> = {
  HEMAT10: { desc: "Diskon 10%, maks Rp10.000 (min Rp20.000)", type: "pct", value: 10, max: 10000, min: 20000 },
  GAMER20: { desc: "Diskon 20%, maks Rp25.000 (min Rp50.000)", type: "pct", value: 20, max: 25000, min: 50000 },
  NEWUSER: { desc: "Potongan Rp5.000 (min Rp15.000)", type: "flat", value: 5000, min: 15000 },
  SEKOLAH: { desc: "Promo pelajar Rp3.000 (min Rp10.000)", type: "flat", value: 3000, min: 10000 },
  BEBASADMIN: { desc: "Gratis biaya admin (min Rp30.000)", type: "fee", value: 0, min: 30000 },
};

export function quote(subtotal: number, methodId: string, code?: string) {
  const m = methods.find((x) => x.id === methodId);
  let discount = 0, error: string | undefined, freeFee = false;
  if (code) {
    const v = vouchers[code];
    if (!v) error = "Kode voucher tidak ditemukan";
    else if (subtotal < v.min) error = `Minimal belanja ${rp(v.min)}`;
    else if (v.type === "fee") freeFee = true;
    else discount = v.type === "pct" ? Math.min(Math.floor((subtotal * v.value) / 100), v.max ?? Infinity) : Math.min(v.value, subtotal);
  }
  const base = subtotal - discount;
  const fee = !m || freeFee ? 0 : m.fee + Math.ceil((base * m.pct) / 100);
  return { subtotal, discount, fee, total: base + fee, error };
}
