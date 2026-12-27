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

const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);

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
        {masuk && <Link href="/profil"><I d="M12 4a4 4 0 100 8 4 4 0 000-8zM5 20c1-5 13-5 14 0" />{t("Akun dan profil", "Account and profile")}</Link>}
        <button onClick={tema}><I d="M20 14a8 8 0 01-10-10 8 8 0 1010 10z" />{t("Tema gelap / terang", "Dark / light theme")}</button>
        <button onClick={gantiBahasa}><I d="M12 3a9 9 0 100 18 9 9 0 000-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />{t("English", "Bahasa Indonesia")}</button>
        <hr />
        <Link href="/tentang"><I d="M12 3a9 9 0 100 18 9 9 0 000-18zM12 11v6M12 7.5v.1" />{t("Tentang dan FAQ", "About and FAQ")}</Link>
        <Link href="/kebijakan-privasi"><I d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z" />{t("Privasi", "Privacy")}</Link>
        <Link href="/kebijakan-penggunaan"><I d="M5 4h14v16H5zM9 9h6M9 13h6" />{t("Kebijakan", "Policy")}</Link>
        <Link href="/ketentuan-layanan"><I d="M6 3h8l4 4v14H6zM14 3v4h4M9 13l2 2 4-4" />{t("Ketentuan", "Terms")}</Link>
        {masuk && <><hr /><button onClick={() => signOut(getFirebaseAuth()).then(() => location.reload())}><I d="M10 4H5v16h5M15 8l4 4-4 4M19 12H9" />{t("Keluar", "Sign out")}</button></>}
      </aside>
      {err ? <p className="err">{err}</p> : <Daftar list={data} tamu={!masuk} />}
      <Nav />
    </main>
  );
}
