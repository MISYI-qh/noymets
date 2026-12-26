"use client";
import Link from "next/link";
import { useT } from "@/lib/ui";

export default function Tentang() {
  const t = useT();
  return (
    <main className="wrap">
      <header className="bar"><Link href="/">{t("Kembali", "Back")}</Link></header>
      <h1>{t("Tentang noymets", "About noymets")}</h1>
      <p>{t("Perpustakaan bahasa bergaya media sosial, dari bahasa manusia sampai bahasa pemrograman.", "A social library of languages, from human to programming languages.")}</p>
      <h2>FAQ</h2>
      <h3>{t("Harus punya akun?", "Do I need an account?")}</h3>
      <p>{t("Tamu hanya bisa melihat kartu. Membuka bahasa perlu masuk.", "Guests only see the cards. Opening a language needs sign-in.")}</p>
      <p>{t("Dibuat oleh", "Made by")} <a href="https://misyi.my.id">Misyi</a></p>
    </main>
  );
}
