"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "firebase/auth";
import Logo from "@/components/Logo";
import { getFirebaseAuth } from "@/lib/firebase";
import { SENTENCE } from "@/lib/legal";
import { useSession } from "@/lib/session";

export default function Beranda() {
  const router = useRouter();
  const s = useSession();
  useEffect(() => {
    if (s.status === "out") router.replace("/");
    if (s.status === "new") router.replace("/daftar");
  }, [s.status, router]);

  if (s.status !== "in") {
    return (
      <main className="stage">
        <Logo size={150} busy />
      </main>
    );
  }
  return (
    <main className="stage">
      <button className="exit" aria-label="Keluar" onClick={() => signOut(getFirebaseAuth())}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 8l4 4-4 4M19 12H9" />
        </svg>
      </button>
      <Logo size={150} />
      <p className="sentence">{SENTENCE}</p>
    </main>
  );
}
