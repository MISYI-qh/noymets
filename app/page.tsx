"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { BAHASA } from "@/lib/bahasa";
import { getFirebaseAuth } from "@/lib/firebase";
import { useSession } from "@/lib/session";

export default function Home() {
  const router = useRouter();
  const s = useSession();
  const [menu, setMenu] = useState(false);
  const masuk = s.status === "in";
  useEffect(() => { if (s.status === "new") router.replace("/daftar"); }, [s.status, router]);

  function tema() {
    const t = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem("tema", t); } catch {}
  }

  return (
    <main className="wrap">
      <header className="bar">
        <button className="ib" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 9h16M4 15h10" /></svg>
        </button>
        <b>noymets</b>
        {masuk ? <Link href="/buat">Buat</Link> : <Link href="/masuk">Masuk</Link>}
      </header>
      {menu && (
        <nav className="menu">
          <button onClick={tema}>Ganti tema gelap / terang</button>
          <Link href="/kebijakan-privasi">Privasi</Link>
          <Link href="/kebijakan-penggunaan">Kebijakan</Link>
          <Link href="/ketentuan-layanan">Ketentuan</Link>
          {masuk && <button onClick={() => signOut(getFirebaseAuth())}>Keluar</button>}
        </nav>
      )}
      {BAHASA.map((b) => (
        <Link key={b.id} className="card" href={masuk ? `/bahasa/${b.id}` : "/masuk"}>
          <small>{b.jenis} · {b.status}</small>
          <h2>{b.nama}</h2>
          <p>{b.singkat}</p>
          <small>{b.tempat} · {b.lahir}</small>
        </Link>
      ))}
    </main>
  );
}
