# TopUpKu

Demo top up game (tugas sekolah). Next.js 15 + TypeScript + Supabase. Semua pembayaran dan harga adalah simulasi.

## Setup
```bash
npm install
cp .env.example .env.local   # isi dua variabel Supabase
npm run dev
```
1. Buat project di supabase.com.
2. Buka **SQL Editor**, jalankan isi `supabase/schema.sql`.
3. Isi `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Project Settings > API). Di Vercel: Settings > Environment Variables, lalu redeploy.
4. Di Supabase **Authentication > URL Configuration**, set Site URL ke domain Vercel kamu.
5. Daftar lewat website, lalu jadikan admin dengan query di bagian bawah `schema.sql`.

## Fitur
- Daftar/masuk, akun user (riwayat pesanan, voucher terpakai, ganti nama & password)
- Dashboard admin (statistik, pesanan, pemakaian voucher); peran dicek di server + RLS database
- Voucher: 1x per akun per kode (unique constraint di database); voucher butuh login
- Musik latar tenang (Web Audio, tanpa file), default mati
- Pembayaran: QRIS, e-wallet, VA, minimarket (simulasi)

## Belum ada
Kelola voucher/produk dari admin, verifikasi email kustom, rate limit berbasis Redis, MFA admin, CSP berbasis nonce. Status pembayaran simulasi bisa diubah user sendiri (khusus demo).
