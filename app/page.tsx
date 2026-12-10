"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { onAuthStateChanged, signInWithPopup, signInWithRedirect, signOut, type User } from "firebase/auth";
import { getFirebaseAuth, googleProvider } from "@/lib/firebase";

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
  const [user, setUser] = useState<User | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    const a = getFirebaseAuth();
    if (!a) {
      setUser(null);
      return;
    }
    return onAuthStateChanged(a, setUser);
  }, []);

  async function masuk() {
    setErr("");
    const a = getFirebaseAuth();
    if (!a) {
      setErr("Login Google belum disambungkan. Isi konfigurasi Firebase dulu.");
      return;
    }
    setBusy(true);
    try {
      await signInWithPopup(a, googleProvider());
    } catch (e) {
      const c = (e as { code?: string }).code;
      if (c === "auth/popup-blocked") {
        await signInWithRedirect(a, googleProvider());
        return;
      }
      if (c !== "auth/popup-closed-by-user" && c !== "auth/cancelled-popup-request") {
        setErr("Gagal masuk dengan Google. Coba lagi.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="gate">
      <div className="top">
        <img src="/logo.png" alt="" />
        noymets
      </div>
      <section className="hero">
        <img className="mark" src="/logo.png" alt="" />
        <h1>Temukan komunitas yang cocok denganmu.</h1>
        <p className="sub">Satu komunitas pada satu waktu. Baca dulu, putuskan mau bertahan sampai kapan.</p>
      </section>
      {user ? (
        <div className="stack">
          <div className="who">
            {user.photoURL ? <img src={user.photoURL} alt="" referrerPolicy="no-referrer" /> : null}
            <span>
              <b>{user.displayName ?? "Akun Google"}</b>
              <span style={{ color: "var(--muted)", fontSize: 14 }}>{user.email}</span>
            </span>
          </div>
          <p className="hint">Berikutnya: lengkapi nama user, sandi, dan usia.</p>
          <button className="out" onClick={() => signOut(getFirebaseAuth()!)}>
            Keluar
          </button>
        </div>
      ) : (
        <div className="stack">
          <button className="gbtn" onClick={masuk} disabled={busy || user === undefined}>
            <GoogleG />
            {busy ? "Membuka Google..." : "Lanjutkan dengan Google"}
          </button>
          {err ? <p className="err" role="alert">{err}</p> : null}
          <div className="or">atau</div>
          <input className="field" type="email" placeholder="Masukkan email kamu" disabled aria-label="Email, segera tersedia" />
          <p className="hint">Masuk dengan email segera tersedia. Untuk sekarang pakai Google.</p>
          <p className="legal">
            Dengan melanjutkan, kamu menyetujui <Link href="/ketentuan-layanan">Ketentuan Layanan</Link> dan{" "}
            <Link href="/kebijakan-penggunaan">Kebijakan Penggunaan</Link> noymets, serta menyatakan telah mengetahui{" "}
            <Link href="/kebijakan-privasi">Kebijakan Privasi</Link>.
          </p>
          <p className="credit">
            Dibuat oleh <a href="https://misyi.my.id">Misyi</a>
          </p>
        </div>
      )}
    </main>
  );
}
