"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";
import { useSession } from "@/lib/session";

export default function Beranda() {
  const router = useRouter();
  const s = useSession();
  useEffect(() => {
    if (s.status === "out") router.replace("/");
    if (s.status === "new") router.replace("/daftar");
  }, [s.status, router]);

  if (s.status !== "in") return <main className="blank" />;
  return (
    <main className="blank">
      <img src="/logo.png" alt="noymets" />
      <p>Halaman ini belum dibuat.</p>
      <button className="out" onClick={() => signOut(getFirebaseAuth())}>Keluar</button>
    </main>
  );
}
