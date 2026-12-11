"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Logo from "@/components/Logo";
import { getFirebaseAuth } from "@/lib/firebase";
import { useSession } from "@/lib/session";
import { COUNTRY_CODES, validate, type Errors } from "@/lib/validate";

export default function Daftar() {
  const router = useRouter();
  const s = useSession();
  const [f, setF] = useState({ name: "", username: "", age: "", country: "ID" });
  const [seen, setSeen] = useState(false);
  const [errs, setErrs] = useState<Errors>({});
  const [busy, setBusy] = useState(false);
  const [top, setTop] = useState("");

  useEffect(() => {
    if (s.status === "out") router.replace("/");
    if (s.status === "in") router.replace("/beranda");
    if ((s.status === "new" || s.status === "error") && !seen) {
      setSeen(true);
      setF((x) => ({ ...x, name: s.user?.displayName ?? "" }));
    }
  }, [s.status, s.user, seen, router]);

  const countries = useMemo(() => {
    const n = new Intl.DisplayNames(["id"], { type: "region" });
    return COUNTRY_CODES.map((c) => ({ c, n: n.of(c) ?? c })).sort((a, b) => a.n.localeCompare(b.n, "id"));
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setF((x) => ({ ...x, [k]: e.target.value }));

  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    setTop("");
    const body = { ...f, age: f.age === "" ? NaN : Number(f.age) };
    const v = validate(body);
    setErrs(v);
    if (Object.keys(v).length) return;
    setBusy(true);
    try {
      const t = await getFirebaseAuth().currentUser?.getIdToken();
      const r = await fetch("/api/daftar", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${t}` },
        body: JSON.stringify(body),
      });
      if (r.ok) return router.replace("/beranda");
      const j = (await r.json().catch(() => ({}))) as { errors?: Errors };
      if (j.errors) setErrs(j.errors);
      else setTop("Pendaftaran gagal. Coba lagi sebentar lagi.");
    } catch {
      setTop("Tidak ada koneksi. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (s.status !== "new" && s.status !== "error") return <main className="stage"><Logo size={150} busy /></main>;

  const E = ({ k }: { k: keyof Errors }) => (errs[k] ? <p className="err" role="alert">{errs[k]}</p> : null);

  return (
    <main className="gate">
      <div className="top">
        <Logo size={64} />
      </div>
      <form className="form" onSubmit={kirim} noValidate style={{ marginTop: 28 }}>
        <h1 style={{ fontSize: 32 }}>Lengkapi akunmu.</h1>
        <p className="note">Tinggal beberapa data sebelum kamu masuk.</p>

        <label className="lbl" htmlFor="name">Nama</label>
        <input id="name" className="in" value={f.name} onChange={set("name")} autoComplete="name" maxLength={50} aria-invalid={!!errs.name} />
        <p className="note">Nama ini hanya tampil di profilmu.</p>
        <E k="name" />

        <label className="lbl" htmlFor="username">Nama pengguna</label>
        <input id="username" className="in" value={f.username} onChange={set("username")} autoComplete="username" autoCapitalize="none" maxLength={30} aria-invalid={!!errs.username} />
        <p className="note">Dipakai untuk chat dan membuat grup. Harus unik.</p>
        <E k="username" />

        <label className="lbl" htmlFor="age">Usia</label>
        <input id="age" className="in" type="number" inputMode="numeric" min={13} max={120} value={f.age} onChange={set("age")} aria-invalid={!!errs.age} />
        <p className="note">Minimal 13 tahun.</p>
        <E k="age" />

        <label className="lbl" htmlFor="country">Negara</label>
        <select id="country" className="in" value={f.country} onChange={set("country")} aria-invalid={!!errs.country}>
          {countries.map((c) => (
            <option key={c.c} value={c.c}>{c.n}</option>
          ))}
        </select>
        <E k="country" />

        {top ? <p className="err" role="alert">{top}</p> : null}
        <button className="pri" disabled={busy}>{busy ? "Menyimpan..." : "Simpan dan masuk"}</button>
      </form>
    </main>
  );
}
