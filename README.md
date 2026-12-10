# noymets

Aplikasi komunitas buatan Misyi. Tahap ini: PWA web (Next.js + TypeScript) dengan halaman masuk Google dan halaman Ketentuan Layanan, Kebijakan Penggunaan, serta Kebijakan Privasi.

## Menjalankan

```
npm install
cp .env.example .env.local   # isi konfigurasi Firebase
npm run dev
```

## Firebase (login Google)

1. console.firebase.google.com, buat project, lalu Add app, pilih Web, salin konfigurasinya ke `.env.local`.
2. Authentication, Sign-in method, aktifkan Google dan pilih email dukungan.
3. Authentication, Settings, Authorized domains, tambahkan `noymets.my.id` dan domain `*.vercel.app` project kamu.

## Deploy ke Vercel

1. Vercel, Add New, Project, import repo ini (framework terdeteksi Next.js).
2. Environment Variables: isi empat variabel `NEXT_PUBLIC_FIREBASE_*`.
3. Settings, Domains, tambahkan `noymets.my.id`, lalu atur DNS di registrar sesuai yang ditampilkan Vercel.

## Isi

- `app/` halaman masuk dan halaman legal
- `lib/legal.ts` teks legal (draf awal, perlu ditinjau ahli hukum sebelum rilis)
- `public/` manifest PWA, service worker, logo dan ikon
- `prototype/komunitas.html` prototipe feed Komunitas
