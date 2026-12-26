"use client";
import { useEffect, useState } from "react";
export type Bahasa = { id: string; nama: string; jenis: string; singkat: string; pembuat: string; lahir: string; tempat: string; status: string; alasan: string };
// Data contoh sampai database bahasa tersambung.
export const BAHASA: Bahasa[] = [
  { id: "indonesia", nama: "Indonesia", jenis: "Manusia", singkat: "Bahasa persatuan Indonesia.", pembuat: "Berkembang dari bahasa Melayu", lahir: "28 Oktober 1928", tempat: "Jakarta", status: "Hidup", alasan: "Mempersatukan penutur ratusan bahasa daerah." },
  { id: "jawa", nama: "Jawa", jenis: "Daerah", singkat: "Bahasa masyarakat Jawa dengan tingkatan tutur.", pembuat: "Masyarakat penuturnya", lahir: "Tertulis sejak sekitar abad ke-9", tempat: "Pulau Jawa", status: "Hidup", alasan: "Tumbuh alami sebagai alat komunikasi." },
  { id: "rust", nama: "Rust", jenis: "Pemrograman", singkat: "Cepat dan aman memori tanpa garbage collector.", pembuat: "Graydon Hoare", lahir: "Dimulai 2006, versi 1.0 pada 2015", tempat: "Kanada", status: "Aktif", alasan: "Membuat perangkat lunak sistem yang aman." },
];

// Bahasa contoh ditambah bahasa buatan user dari database.
export function useBahasa() {
  const [list, setList] = useState<Bahasa[]>(BAHASA);
  useEffect(() => {
    fetch("/api/bahasa").then((r) => (r.ok ? r.json() : [])).then((d: Bahasa[]) => setList([...d, ...BAHASA])).catch(() => {});
  }, []);
  return list;
}
