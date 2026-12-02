// Semua dummy. Dipakai bersama oleh form (pratinjau) dan server (hitungan resmi).
export type Method = { id: string; name: string; group: "QRIS" | "E-Wallet" | "Virtual Account" | "Minimarket"; pct?: number; flat?: number };
export type Voucher = { code: string; desc: string; pct?: number; flat?: number; max?: number; min: number; freeFee?: boolean };

export const methods: Method[] = [
  { id: "qris", name: "QRIS", group: "QRIS", pct: 0.7 },
  { id: "gopay", name: "GoPay", group: "E-Wallet", pct: 1.5 },
  { id: "dana", name: "DANA", group: "E-Wallet", pct: 1.5 },
  { id: "ovo", name: "OVO", group: "E-Wallet", pct: 1.5 },
  { id: "shopeepay", name: "ShopeePay", group: "E-Wallet", pct: 1.5 },
  { id: "linkaja", name: "LinkAja", group: "E-Wallet", pct: 1.5 },
  { id: "bca", name: "BCA VA", group: "Virtual Account", flat: 4000 },
  { id: "bni", name: "BNI VA", group: "Virtual Account", flat: 4000 },
  { id: "bri", name: "BRI VA", group: "Virtual Account", flat: 4000 },
  { id: "mandiri", name: "Mandiri VA", group: "Virtual Account", flat: 4000 },
  { id: "permata", name: "Permata VA", group: "Virtual Account", flat: 4000 },
  { id: "alfamart", name: "Alfamart", group: "Minimarket", flat: 2500 },
  { id: "indomaret", name: "Indomaret", group: "Minimarket", flat: 2500 },
];
export const groups = ["QRIS", "E-Wallet", "Virtual Account", "Minimarket"] as const;

export const vouchers: Voucher[] = [
  { code: "HEMAT10", desc: "Diskon 10% (maks Rp10.000), min Rp20.000", pct: 10, max: 10000, min: 20000 },
  { code: "PELAJAR", desc: "Potongan Rp5.000, min Rp15.000", flat: 5000, min: 15000 },
  { code: "GAMERBARU", desc: "Diskon 15% (maks Rp20.000), min Rp30.000", pct: 15, max: 20000, min: 30000 },
  { code: "BEBASADMIN", desc: "Gratis biaya layanan, min Rp10.000", freeFee: true, min: 10000 },
];

export type Quote = { method: Method; subtotal: number; discount: number; fee: number; total: number; voucherError: string };

export function quote(subtotal: number, methodId: string, code?: string): Quote | null {
  const method = methods.find((m) => m.id === methodId);
  if (!method) return null;
  let discount = 0, freeFee = false, voucherError = "";
  if (code) {
    const v = vouchers.find((x) => x.code === code.trim().toUpperCase());
    if (!v) voucherError = "Kode voucher tidak ditemukan";
    else if (subtotal < v.min) voucherError = `Minimal belanja Rp${v.min.toLocaleString("id-ID")}`;
    else { discount = v.pct ? Math.min(Math.floor((subtotal * v.pct) / 100), v.max ?? Infinity) : v.flat ?? 0; freeFee = !!v.freeFee; }
  }
  const base = subtotal - discount;
  const fee = freeFee ? 0 : Math.round((method.pct ? (base * method.pct) / 100 : 0) + (method.flat ?? 0));
  return { method, subtotal, discount, fee, total: base + fee, voucherError };
}
