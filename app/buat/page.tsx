"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { kompresGambar } from "@/lib/kompres";
import { useT } from "@/lib/ui";
import { useSession } from "@/lib/session";

const kb = (n: number) => `${Math.ceil(n / 1024)} KB`;

export default function Buat() {
  const router = useRouter();
  const s = useSession();
  const t = useT();
  const area = useRef<HTMLTextAreaElement>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const [teks, setTeks] = useState("");
  const [audio, setAudio] = useState<string[]>([]);
  const [logo, setLogo] = useState<{ url: string; info: string }>();
  const [aktif, setAktif] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);
  useEffect(() => () => { if (rec.current?.state === "recording") rec.current.stop(); }, []);

  // Sisipkan penanda audio tepat di posisi kursor.
  function sisip(blob: Blob) {
    const url = URL.createObjectURL(blob);
    const el = area.current;
    const di = el?.selectionStart ?? Number.MAX_SAFE_INTEGER;
    setAudio((a) => {
      setTeks((t) => `${t.slice(0, di)}[audio ${a.length + 1}]${t.slice(di)}`);
      return [...a, url];
    });
  }

  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const token = await s.user?.getIdToken();
    const r = await fetch("/api/bahasa", { method: "POST", headers: { authorization: `Bearer ${token}` }, body: JSON.stringify(data) }).catch(() => null);
    if (r?.ok) router.push("/");
    else setErr(t("Gagal menyimpan.", "Could not save."));
  }

  async function rekam() {
    if (aktif) return rec.current?.stop();
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Opus 64 kbps: kecil, dan untuk suara bicara nyaris tak terbedakan.
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
      const bagian: Blob[] = [];
      const batas = setTimeout(() => r.state === "recording" && r.stop(), 30000);
      r.ondataavailable = (e) => bagian.push(e.data);
      r.onstop = () => {
        clearTimeout(batas);
        stream.getTracks().forEach((t) => t.stop());
        sisip(new Blob(bagian, { type: r.mimeType }));
        setAktif(false);
      };
      rec.current = r;
      r.start();
      setAktif(true);
    } catch { setErr("Mikrofon tidak bisa dipakai. Cek izin browser."); }
  }

  async function pilihLogo(f?: File) {
    if (!f) return;
    try {
      const b = await kompresGambar(f);
      setLogo({ url: URL.createObjectURL(b), info: `${kb(f.size)} menjadi ${kb(b.size)}` });
    } catch { setErr("Gambar tidak bisa dibaca."); }
  }

  if (s.status !== "in") return <main className="wrap"><p>Memuat...</p></main>;
  return (
    <main className="wrap">
      <header className="bar"><Link href="/">{t("Kembali", "Back")}</Link><b>{t("Buat bahasa", "Create a language")}</b><span className="ib" /></header>
      <p className="note">{t("Logo, isi, dan audio masih pratinjau.", "Logo, content and audio are preview only.")}</p>
      <form className="form" onSubmit={simpan}>
        {([["nama", t("Nama bahasa", "Language name"), 60], ["jenis", t("Jenis", "Type"), 30], ["singkat", t("Deskripsi singkat", "Short description"), 200], ["pembuat", t("Pembuat", "Creator"), 100], ["lahir", t("Kapan lahir", "When born"), 60], ["tempat", t("Dibuat di mana", "Where made"), 100], ["status", "Status", 30], ["alasan", t("Kenapa dibuat", "Why made"), 500]] as const).map(([k, l, max]) => (
          <label key={k} className="lbl">{l}<input className="in" name={k} required maxLength={max} /></label>
        ))}
        <button className="pri">{t("Simpan bahasa", "Save language")}</button>
      </form>
      <label className="lbl">{t("Logo (opsional)", "Logo (optional)")}<input className="file" type="file" accept="image/*" onChange={(e) => pilihLogo(e.target.files?.[0])} /></label>
      {logo && <p className="note"><img className="pp" src={logo.url} alt="Logo" /> {logo.info}</p>}
      <label className="lbl" htmlFor="isi">{t("Isi", "Content")}</label>
      <textarea id="isi" ref={area} className="in isi" value={teks} onChange={(e) => setTeks(e.target.value)} />
      <div className="row">
        <button className="chip" onClick={rekam}>{aktif ? t("Berhenti", "Stop") : t("Rekam di posisi kursor", "Record at cursor")}</button>
        <label className="chip">{t("Pilih file audio", "Choose audio file")}<input hidden type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) sisip(f); e.target.value = ""; }} /></label>
      </div>
      {err && <p className="err">{err}</p>}
      <h2>{t("Pratinjau", "Preview")}</h2>
      <div className="hasil">
        {teks.split(/(\[audio \d+\])/).map((p, i) => {
          const m = p.match(/^\[audio (\d+)\]$/);
          const src = m && audio[Number(m[1]) - 1];
          return src ? <audio key={i} controls src={src} /> : <span key={i}>{p}</span>;
        })}
      </div>
    </main>
  );
}
