# TopUpKu

Platform top-up game online yang cepat, aman, dan interaktif. Dibangun dengan Next.js 15, TypeScript, Prisma, dan animasi GSAP/Motion/Lenis.

![Status](https://img.shields.io/badge/status-in%20development-yellow)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)
![License](https://img.shields.io/badge/license-MIT-green)

## Daftar Isi

- [Tentang Proyek](#tentang-proyek)
- [Fitur](#fitur)
- [Tech Stack](#tech-stack)
- [Arsitektur](#arsitektur)
- [Prasyarat](#prasyarat)
- [Instalasi](#instalasi)
- [Konfigurasi Environment](#konfigurasi-environment)
- [Setup Database](#setup-database)
- [Menjalankan Aplikasi](#menjalankan-aplikasi)
- [Peran dan Hak Akses](#peran-dan-hak-akses)
- [Alur Pembayaran](#alur-pembayaran)
- [Struktur Folder](#struktur-folder)
- [Scripts](#scripts)
- [Keamanan](#keamanan)
- [Testing](#testing)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Kontribusi](#kontribusi)
- [Lisensi](#lisensi)

## Tentang Proyek

TopUpKu adalah website top-up game online untuk game populer seperti Mobile Legends: Bang Bang, PUBG Mobile, Free Fire, Honor of Kings, Genshin Impact, dan Valorant. Pengguna dapat memilih nominal, memasukkan ID akun, memilih pembayaran, dan melacak pesanan secara real-time.

Proyek ini menekankan:

- Keamanan berlapis dengan baseline OWASP Top 10 dan OWASP ASVS Level 2
- Desain "Dark Esports Editorial" yang khas, bukan template AI generik
- Animasi scroll premium dengan GSAP, Motion, dan Lenis
- Alur operasional lengkap untuk user, customer service, admin, dan super admin

## Fitur

### Publik

- Hero parallax dan pencarian game
- Grid game populer dengan thumbnail resmi
- Section promo dengan horizontal scroll
- Pinned section "Cara Top Up"
- Detail game dan daftar nominal
- Checkout dengan validasi akun
- Lacak pesanan berdasarkan invoice
- FAQ, testimoni, dan halaman legal

### Pengguna

- Registrasi, login, dan lupa password
- Dashboard profil
- Riwayat transaksi dan tagihan
- Unduh invoice PDF
- Pengajuan refund dan tiket bantuan
- Notifikasi status pesanan

### Customer Service

- Pencarian pesanan berdasarkan invoice, email, atau ID akun
- Melihat detail transaksi dan riwayat komunikasi
- Membuat dan membalas tiket
- Mengirim ulang invoice
- Membantu status pending dengan catatan audit
- Tidak dapat mengubah harga atau menghapus transaksi

### Admin

- CRUD game, kategori, produk, nominal, harga, stok, banner, dan voucher
- Melihat semua pesanan
- Mengelola refund dengan alur approval
- Laporan penjualan
- Mengelola user dan role, kecuali super admin

### Super Admin

- Semua akses admin
- Mengelola role dan permission
- Mengakses audit log
- Konfigurasi keamanan dan integrasi pembayaran
- Wajib MFA

## Tech Stack

| Kategori | Teknologi |
|---|---|
| Framework | Next.js 15 App Router |
| Bahasa | TypeScript strict mode |
| UI | Tailwind CSS, shadcn/ui, Lucide Icons |
| Animasi | GSAP, ScrollTrigger, Motion for React, Lenis |
| Form | React Hook Form, Zod |
| State | Zustand |
| Database | PostgreSQL / Supabase, Prisma |
| Auth | Auth.js / NextAuth |
| Cache & Queue | Redis |
| Pembayaran | Midtrans / Xendit |
| Storage | S3-compatible storage |
| Deployment | Vercel / VPS dengan Docker |

## Arsitektur

```text
Browser
  |
  v
Next.js App Router
  |-- Server Components
  |-- Route Handlers / API
  |-- Middleware (auth, RBAC, rate limit)
  |
  +--> PostgreSQL (Prisma)
  +--> Redis (session, rate limit, queue)
  +--> Payment Gateway (webhook)
  +--> S3 Storage (upload, invoice)
```

Prinsip utama:

- Validasi input di server, bukan hanya di client
- Otorisasi object-level untuk setiap resource
- Harga dan total dihitung ulang di server
- Webhook pembayaran diverifikasi signature dan idempotency
- Audit log untuk aksi admin dan customer service

## Prasyarat

- Node.js 20 atau lebih baru
- pnpm 9 atau lebih baru
- PostgreSQL 15 atau lebih baru
- Redis 7 atau lebih baru
- Akun Midtrans/Xendit untuk pembayaran nyata
- Akun S3-compatible untuk storage

## Instalasi

```bash
git clone https://github.com/username/topupku.git
cd topupku
pnpm install
cp .env.example .env
```

Edit `.env` sesuai konfigurasi lokal, lalu jalankan migrasi dan seed.

## Konfigurasi Environment

Buat file `.env` berdasarkan `.env.example`.

```env
# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
NODE_ENV=development

# Database
DATABASE_URL=postgresql://postgres:password@localhost:5432/topupku

# Auth
AUTH_SECRET=generate-dengan-openssl-rand-base64-32
AUTH_URL=http://localhost:3000

# Redis
REDIS_URL=redis://localhost:6379

# Payment
MIDTRANS_SERVER_KEY=
MIDTRANS_CLIENT_KEY=
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_WEBHOOK_SECRET=

# Storage
S3_ENDPOINT=
S3_REGION=
S3_BUCKET=
S3_ACCESS_KEY_ID=
S3_SECRET_ACCESS_KEY=

# Email
SMTP_HOST=
SMTP_PORT=
SMTP_USER=
SMTP_PASSWORD=
EMAIL_FROM=noreply@topupku.id

# Security
RATE_LIMIT_WINDOW=60
RATE_LIMIT_MAX=100
```

Jangan pernah commit file `.env` atau secret ke repository.

## Setup Database

```bash
# Generate Prisma client
pnpm prisma generate

# Jalankan migrasi
pnpm prisma migrate dev

# Seed data awal
pnpm prisma db seed
```

Untuk production:

```bash
pnpm prisma migrate deploy
```

## Menjalankan Aplikasi

```bash
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000).

Untuk build production:

```bash
pnpm build
pnpm start
```

## Peran dan Hak Akses

| Fitur | Guest | User | CS | Admin | Super Admin |
|---|---|---|---|---|---|
| Lihat game dan harga | Ya | Ya | Ya | Ya | Ya |
| Checkout | Ya | Ya | Tidak | Tidak | Tidak |
| Riwayat transaksi sendiri | Tidak | Ya | Tidak | Tidak | Tidak |
| Cari semua pesanan | Tidak | Tidak | Ya | Ya | Ya |
| Ubah status pending | Tidak | Tidak | Terbatas | Ya | Ya |
| Refund | Tidak | Ajukan | Ajukan | Approve | Approve |
| CRUD produk | Tidak | Tidak | Tidak | Ya | Ya |
| Kelola role | Tidak | Tidak | Tidak | Tidak | Ya |
| Audit log | Tidak | Tidak | Tidak | Terbatas | Ya |

## Alur Pembayaran

1. User memilih game dan nominal
2. User mengisi User ID dan Zone ID
3. Server memvalidasi produk, harga, dan stok
4. Order dibuat dengan status `PENDING`
5. User diarahkan ke payment gateway
6. Gateway mengirim webhook
7. Server memverifikasi signature dan idempotency
8. Status berubah menjadi `PAID`
9. Sistem memproses top-up
10. Status menjadi `SUCCESS` atau `FAILED`
11. Invoice dan notifikasi dikirim ke user

Status order:

- `PENDING`
- `PAID`
- `PROCESSING`
- `SUCCESS`
- `FAILED`
- `REFUNDED`
- `CANCELLED`

## Struktur Folder

```text
topupku/
â”œâ”€â”€ app/
â”‚   â”œâ”€â”€ (public)/
â”‚   â”œâ”€â”€ (auth)/
â”‚   â”œâ”€â”€ dashboard/
â”‚   â”œâ”€â”€ admin/
â”‚   â”œâ”€â”€ cs/
â”‚   â””â”€â”€ api/
â”œâ”€â”€ components/
â”‚   â”œâ”€â”€ ui/
â”‚   â”œâ”€â”€ game/
â”‚   â”œâ”€â”€ checkout/
â”‚   â”œâ”€â”€ dashboard/
â”‚   â””â”€â”€ animation/
â”œâ”€â”€ lib/
â”‚   â”œâ”€â”€ auth/
â”‚   â”œâ”€â”€ db/
â”‚   â”œâ”€â”€ payments/
â”‚   â”œâ”€â”€ security/
â”‚   â””â”€â”€ utils/
â”œâ”€â”€ prisma/
â”‚   â”œâ”€â”€ schema.prisma
â”‚   â””â”€â”€ seed.ts
â”œâ”€â”€ public/
â”œâ”€â”€ tests/
â”œâ”€â”€ .env.example
â”œâ”€â”€ next.config.ts
â”œâ”€â”€ package.json
â””â”€â”€ README.md
```

## Scripts

| Script | Fungsi |
|---|---|
| `pnpm dev` | Menjalankan development server |
| `pnpm build` | Build production |
| `pnpm start` | Menjalankan hasil build |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | Pemeriksaan TypeScript |
| `pnpm test` | Unit dan integration test |
| `pnpm test:e2e` | End-to-end test |
| `pnpm prisma generate` | Generate Prisma client |
| `pnpm prisma migrate dev` | Migrasi development |
| `pnpm prisma db seed` | Seed data |
| `pnpm security:audit` | Audit dependency |

## Keamanan

Proyek ini menerapkan defense in depth:

- Validasi semua input dengan Zod di server
- Prisma ORM dan parameterized query untuk mencegah SQL injection
- Sanitasi HTML dan escaping output untuk mencegah XSS
- CSRF protection untuk request berbasis cookie
- Cookie httpOnly, Secure, dan SameSite
- Argon2id untuk hash password
- MFA untuk admin, super admin, dan CS
- RBAC dan object-level authorization untuk mencegah IDOR
- Rate limiting pada login, checkout, dan endpoint sensitif
- Verifikasi signature webhook dan idempotency key
- Security headers: CSP, HSTS, X-Content-Type-Options, frame-ancestors
- Audit log immutable untuk aksi admin dan CS
- Enkripsi data sensitif at rest dan TLS in transit
- Secret disimpan di environment manager
- Dependency scanning, secret scanning, SAST, dan DAST di CI/CD

Checklist sebelum go-live:

- [ ] Semua secret production sudah dirotasi
- [ ] MFA aktif untuk role administratif
- [ ] Security headers aktif dan diuji
- [ ] Rate limiting aktif di seluruh endpoint kritis
- [ ] Webhook pembayaran diverifikasi
- [ ] Backup dan restore sudah diuji
- [ ] Audit log berfungsi
- [ ] Dependency audit bersih dari celah kritis
- [ ] Penetration test eksternal selesai
- [ ] Incident response plan tersedia

Tidak ada sistem yang 100% bebas celah. Lakukan audit dan pentest berkala.

## Testing

```bash
# Unit test
pnpm test

# End-to-end test
pnpm test:e2e

# Type check
pnpm typecheck

# Lint
pnpm lint
```

Area yang wajib diuji:

- Validasi harga di server
- Otorisasi antar role
- Alur checkout dan webhook
- Pencegahan duplicate order
- Rate limiting
- Refund dan audit log

## Deployment

### Vercel

1. Import repository ke Vercel
2. Tambahkan environment variables
3. Hubungkan PostgreSQL dan Redis
4. Jalankan `pnpm prisma migrate deploy`
5. Deploy

### Docker

```bash
docker build -t topupku .
docker run -p 3000:3000 --env-file .env topupku
```

Pastikan:

- `NODE_ENV=production`
- `AUTH_URL` menggunakan HTTPS
- Secret tidak ditulis di Dockerfile
- Database dan Redis tidak terekspos ke publik

## Troubleshooting

### Prisma Client tidak ditemukan

```bash
pnpm prisma generate
```

### Migrasi gagal

Periksa `DATABASE_URL`, pastikan PostgreSQL berjalan, lalu jalankan:

```bash
pnpm prisma migrate status
```

### Animasi tidak berjalan

- Pastikan komponen animasi hanya dirender di client
- Periksa integrasi Lenis dan ScrollTrigger
- Pastikan `prefers-reduced-motion` tidak mematikan animasi secara tidak sengaja

### Webhook tidak diterima

- Pastikan URL webhook dapat diakses publik
- Periksa signature dan secret
- Cek log server dan dashboard payment gateway

## Kontribusi

1. Fork repository
2. Buat branch fitur: `git checkout -b feat/nama-fitur`
3. Commit perubahan: `git commit -m "feat: menambahkan fitur"`
4. Push branch: `git push origin feat/nama-fitur`
5. Buat pull request

Gunakan conventional commits dan pastikan lint, typecheck, dan test lulus.

## Lisensi

MIT License. Lihat file `LICENSE` untuk detail.

Aset game, logo, dan merek dagang adalah milik pemiliknya masing-masing. Pastikan penggunaan aset resmi sesuai izin dan ketentuan yang berlaku.
