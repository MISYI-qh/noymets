"use client";
import Suara from "@/components/Suara";
import Ikon from "@/components/Ikon";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Head from "@/components/Head";
import { api, media } from "@/lib/api";
import { kompresGambar } from "@/lib/kompres";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/ui";
import type { Bahasa } from "@/app/bahasa/[id]/page";

export default function Editor({ awal }: { awal?: Bahasa }) {
  const t = useT();
  const router = useRouter();
  const s = useSession();
  const area = useRef<HTMLTextAreaElement>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const [teks, setTeks] = useState(awal?.isi ?? "");
  const [audio, setAudio] = useState<string[]>(awal?.audio ?? []);
  const [logo, setLogo] = useState(awal?.logo ?? "");
  const [aktif, setAktif] = useState(false);
  const [sibuk, setSibuk] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);
  useEffect(() => () => { if (rec.current?.state === "recording") rec.current.stop(); }, []);

  async function unggah(blob: Blob) {
    setSibuk(true); setErr("");
    try { return (await api<{ id: string }>("media", blob)).id; }
    catch (e) { setErr((e as Error).message); }
    finally { setSibuk(false); }
  }
  // Penanda audio disisipkan di posisi kursor.
  async function sisip(blob: Blob) {
    const di = area.current?.selectionStart ?? Number.MAX_SAFE_INTEGER;
    const id = await unggah(blob);
    if (!id) return;
    setAudio((a) => [...a, id]);
    setTeks((x) => `${x.slice(0, di)}[audio ${audio.length + 1}]${x.slice(di)}`);
  }
  async function rekam() {
    if (aktif) return rec.current?.stop();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream, { audioBitsPerSecond: 64000 });
      const bagian: Blob[] = [];
      const batas = setTimeout(() => r.state === "recording" && r.stop(), 30000);
      r.ondataavailable = (e) => bagian.push(e.data);
      r.onstop = () => {
        clearTimeout(batas);
        stream.getTracks().forEach((x) => x.stop());
        setAktif(false);
        sisip(new Blob(bagian, { type: r.mimeType }));
      };
      rec.current = r;
      r.start();
      setAktif(true);
    } catch { setErr(t("Mikrofon tidak bisa dipakai.", "Microphone unavailable.")); }
  }
  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setSibuk(true);
    try {
      const r = await api<{ id: string }>(awal ? `bahasa?id=${awal.id}` : "bahasa", { ...data, isi: teks, audio, logo });
      router.replace(`/bahasa/${r.id}`);
    } catch (x) { setErr((x as Error).message); setSibuk(false); }
  }

  if (s.status !== "in") return <main className="wrap"><p>...</p></main>;
  return (
    <main className="wrap">
      <Head judul={awal ? t("Ubah bahasa", "Edit language") : t("Buat bahasa", "Create a language")} />
      <form className="form" onSubmit={simpan}>
        {([["nama", t("Nama bahasa", "Language name"), 60], ["jenis", t("Jenis", "Type"), 30], ["singkat", t("Deskripsi singkat", "Short description"), 200], ["pembuat", t("Pembuat", "Creator"), 100], ["lahir", t("Kapan lahir", "When born"), 60], ["tempat", t("Dibuat di mana", "Where made"), 100], ["status", "Status", 30], ["alasan", t("Kenapa dibuat", "Why made"), 500]] as const).map(([k, l, max]) => (
          <label key={k} className="lbl">{l}<input className="in" name={k} required maxLength={max} defaultValue={awal?.[k]} /></label>
        ))}
        <label className="lbl">{t("Logo (opsional)", "Logo (optional)")}<input className="file" type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { const id = await unggah(await kompresGambar(f)); if (id) setLogo(id); } }} /></label>
        {logo && <img className="pp" src={media(logo)} alt="Logo" />}
        <label className="lbl" htmlFor="isi">{t("Isi", "Content")}</label>
        <textarea id="isi" ref={area} className="in isi" maxLength={20000} value={teks} onChange={(e) => setTeks(e.target.value)} />
        <div className="row">
          <button type="button" className={aktif ? "chip rekam" : "chip"} onClick={rekam}><Ikon n={aktif ? "henti" : "mik"} />{aktif ? t("Berhenti", "Stop") : t("Rekam di posisi kursor", "Record at cursor")}</button>
          <label className="chip"><Ikon n="berkas" />{t("Pilih file audio", "Choose audio file")}<input hidden type="file" accept="audio/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) sisip(f); e.target.value = ""; }} /></label>
        </div>
        {audio.map((a, i) => <p key={a}><Suara src={media(a)} label={`audio ${i + 1}`} /></p>)}
        {err && <p className="err">{err}</p>}
        <button className="pri" disabled={sibuk || aktif}>{sibuk ? "..." : t("Simpan bahasa", "Save language")}</button>
      </form>
    </main>
  );
}
