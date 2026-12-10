# noymets

Aplikasi komunitas buatan Misyi. Tahap ini: PWA web (Next.js + TypeScript) dengan login Google, alur daftar, dan halaman legal. Data pengguna disimpan oleh server Rust (`server/`) ke Neon Postgres.

## Menjalankan

```
npm install
cp .env.example .env.local   # isi konfigurasi Firebase
npm run dev
```

## Arsitektur sekarang

- Login: Firebase Auth (Google). Layar Google memakai domain sendiri lewat proxy `/__/auth` di `next.config.ts`.
- Web: Next.js di Vercel. Permintaan `/api/*` diteruskan ke server Rust lewat `API_ORIGIN`.
- Server: Rust (Axum) di `server/`. Memverifikasi token Firebase (RS256 + JWKS) lalu menyimpan profil ke Neon. Tidak ada sandi yang disimpan.
- Database: Neon Postgres, skema di `db/schema.sql`.

## Menjalankan server Rust

```
cd server
DATABASE_URL=postgres://... cargo run --release
```

Variabel: `DATABASE_URL` (wajib), `PORT` (8080), `FIREBASE_PROJECT_ID` (noymets), `ALLOWED_ORIGIN` (https://noymets.my.id). Ada `Dockerfile` untuk VPS.

## Firebase

Authentication, Sign-in method: Google aktif. Authorized domains: `noymets.my.id`. Di Google Cloud, Credentials, Web client: tambahkan redirect URI `https://noymets.my.id/__/auth/handler`.

## Vercel

Import repo, lalu isi `API_ORIGIN` (alamat server Rust). Tambahkan domain `noymets.my.id`.

## Isi

- `app/` halaman masuk, daftar, beranda, dan legal
- `server/` server Rust
- `lib/legal.ts` teks legal (draf awal, perlu ditinjau ahli hukum sebelum rilis)
- `public/` manifest PWA, service worker, logo, ikon
- `prototype/komunitas.html` prototipe feed Komunitas
