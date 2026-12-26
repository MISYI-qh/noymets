"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import Daftar from "@/components/Kartu";
import Nav from "@/components/Nav";
import { useData, type Kartu } from "@/lib/api";
import { getFirebaseAuth } from "@/lib/firebase";
import { useSession } from "@/lib/session";
import { gantiBahasa, useT } from "@/lib/ui";

export default function Home() {
  const router = useRouter();
  const s = useSession();
  const t = useT();
  const [menu, setMenu] = useState(false);
  const { data, err } = useData<Kartu[]>("bahasa");
  const masuk = s.status === "in";
  useEffect(() => { if (s.status === "new") router.replace("/daftar"); }, [s.status, router]);

  function tema() {
    const v = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = v;
    localStorage.setItem("tema", v);
  }

  return (
    <main className="wrap">
      <header className="bar">
        <button className="ib" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 9h16M4 15h10" /></svg>
        </button>
        <b>noymets</b>
        {masuk ? <span className="ib" /> : <Link href="/masuk">{t("Masuk", "Sign in")}</Link>}
      </header>
      <div className={menu ? "tirai buka" : "tirai"} onClick={() => setMenu(false)} />
      <aside className={menu ? "laci buka" : "laci"} inert={!menu}>
        <b>noymets</b>
        {masuk && <Link href="/profil">{t("Akun dan profil", "Account and profile")}</Link>}
        <button onClick={tema}>{t("Tema gelap / terang", "Dark / light theme")}</button>
        <button onClick={gantiBahasa}>{t("English", "Bahasa Indonesia")}</button>
        <hr />
        <Link href="/tentang">{t("Tentang dan FAQ", "About and FAQ")}</Link>
        <Link href="/kebijakan-privasi">{t("Privasi", "Privacy")}</Link>
        <Link href="/kebijakan-penggunaan">{t("Kebijakan", "Policy")}</Link>
        <Link href="/ketentuan-layanan">{t("Ketentuan", "Terms")}</Link>
        {masuk && <><hr /><button onClick={() => signOut(getFirebaseAuth()).then(() => location.reload())}>{t("Keluar", "Sign out")}</button></>}
      </aside>
      {err ? <p className="err">{err}</p> : <Daftar list={data} tamu={!masuk} />}
      <Nav />
    </main>
  );
}
