# TopUpKu

Website top-up game, arah desain "Dark Esports Editorial". Next.js 15 + TypeScript strict.

## Jalankan
```bash
npm install
npm run dev
```

## Sudah ada (fondasi)
- Security headers: CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy (`next.config.ts`)
- `POST /api/order`: validasi Zod, harga dihitung di server dari `lib/catalog.ts`, rate limit sementara, idempotency key, mock payment
- Lenis + GSAP ticker + ScrollTrigger dalam satu loop, hormati `prefers-reduced-motion`

## Belum ada (roadmap, urut prioritas)
1. Prisma + PostgreSQL, model Order/OrderEvent/AuditLog, unique idempotencyKey
2. Auth.js (cookie httpOnly), Argon2id, RBAC, MFA untuk CS/admin/super admin
3. Payment gateway (Midtrans/Xendit) + verifikasi signature webhook
4. Rate limiting via Redis, CAPTCHA pada login/checkout
5. Dashboard user, CS, admin; invoice PDF; refund dengan approval
6. CSP berbasis nonce, CI (dependency/secret scan, SAST), pentest sebelum go-live
7. Artwork game resmi (butuh lisensi/izin penerbit), Motion, animasi pinned/horizontal

Catatan: tidak ada sistem yang "100% aman"; ini hardening berlapis, bukan jaminan.
