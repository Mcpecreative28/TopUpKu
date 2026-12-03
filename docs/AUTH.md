# Autentikasi (Supabase)

Masuk dengan **email**, **Google**, atau **GitHub**. Sesi disimpan di cookie httpOnly lewat `@supabase/ssr`; `/akun` dan `/admin` dilindungi middleware, dan `/admin` mengecek peran di server + RLS database.

## Admin
Akun dengan email `ryoga9753@gmail.com` otomatis menjadi admin **hanya jika masuk lewat Google atau GitHub** dan email-nya terverifikasi oleh penyedia (trigger `grant_admin_on_identity`). Pendaftaran email+password tidak otomatis admin, supaya orang lain tidak bisa mendaftar dengan email itu dan mengambil alih peran admin.

## Mengaktifkan Google / GitHub (sekali saja, di dashboard)
Callback Supabase: `https://rzqixpnrxudulkmeocrl.supabase.co/auth/v1/callback`

1. **GitHub**: github.com/settings/developers > New OAuth App. Homepage = domain Vercel, Authorization callback URL = callback Supabase di atas. Salin Client ID dan Client Secret ke Supabase > Authentication > Sign In / Providers > GitHub.
2. **Google**: console.cloud.google.com > APIs & Services > Credentials > OAuth client ID (Web). Authorized redirect URI = callback Supabase di atas. Salin Client ID dan Secret ke Supabase > Providers > Google.
3. Supabase > Authentication > URL Configuration: Site URL = domain Vercel; Redirect URLs tambahkan `https://DOMAIN/auth/callback`.
4. Biarkan **Confirm email** aktif untuk pendaftaran email.
