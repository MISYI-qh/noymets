"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithPopup, signInWithRedirect } from "firebase/auth";
import Logo from "@/components/Logo";
import { getFirebaseAuth, googleProvider } from "@/lib/firebase";
import { useT } from "@/lib/ui";
import { useSession } from "@/lib/session";

function GoogleG() {
  return (
    <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true">
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
      <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.8 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
    </svg>
  );
}

export default function Masuk() {
  const router = useRouter();
  const s = useSession();
  const t = useT();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (s.status === "in") router.replace("/");
    // Jika server belum bisa dihubungi, lanjut ke daftar supaya alur tetap terlihat.
    if (s.status === "new" || s.status === "error") router.replace("/daftar");
  }, [s.status, router]);

  async function masuk() {
    setBusy(true);
    const a = getFirebaseAuth();
    try {
      await signInWithPopup(a, googleProvider());
    } catch (e) {
      if ((e as { code?: string }).code === "auth/popup-blocked") {
        await signInWithRedirect(a, googleProvider());
        return;
      }
      setErr((e as { code?: string }).code ?? "gagal");
    } finally {
      setBusy(false);
    }
  }

  const checking = s.status !== "out";

  return (
    <main className="stage">
      <Logo size={230} busy={busy || checking} />
      <button className="gbtn" onClick={masuk} disabled={busy || checking}>
        <GoogleG />
        {t("Lanjutkan dengan Google", "Continue with Google")}
      </button>
      {err && <p className="err">{t("Login gagal", "Sign-in failed")}: {err}</p>}
    </main>
  );
}
