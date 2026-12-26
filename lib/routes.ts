import { slugs } from "@/lib/legal";

export const SITE = "https://noymets.my.id";

type Freq = "daily" | "weekly" | "monthly" | "yearly";

// Daftar halaman publik statis yang BENAR-BENAR ada. Sitemap dibuat dari sini.
// Tambahkan halaman baru (FAQ, About, dll) di sini saat halamannya sudah dibuat.
// Jangan masukkan link postingan atau profil user.
export const PUBLIC_PAGES: { path: string; priority: number; freq: Freq }[] = [
  { path: "/", priority: 1, freq: "weekly" },
  { path: "/masuk", priority: 0.5, freq: "yearly" },
  { path: "/tentang", priority: 0.4, freq: "monthly" },
  { path: "/cari", priority: 0.5, freq: "weekly" },
  ...slugs.map((s) => ({ path: `/${s}`, priority: 0.3, freq: "yearly" as Freq })),
];

// Halaman privat yang tidak boleh diindeks mesin pencari.
export const PRIVATE_PATHS = ["/api/", "/__/", "/daftar", "/beranda", "/bahasa/", "/komen/", "/u/", "/buat", "/profil", "/notifikasi"];
