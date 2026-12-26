"use client";
import { use, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BAHASA } from "@/lib/bahasa";
import { useSession } from "@/lib/session";

export default function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const b = BAHASA.find((x) => x.id === id);
  const router = useRouter();
  const s = useSession();
  const rec = useRef<MediaRecorder | null>(null);
  const [aktif, setAktif] = useState(false);
  const [audio, setAudio] = useState("");
  const [err, setErr] = useState("");
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);
  useEffect(() => () => { if (rec.current?.state === "recording") rec.current.stop(); }, []);

  async function rekam() {
    if (aktif) return rec.current?.stop();
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const r = new MediaRecorder(stream);
      const bagian: Blob[] = [];
      const batas = setTimeout(() => r.state === "recording" && r.stop(), 30000);
      r.ondataavailable = (e) => bagian.push(e.data);
      r.onstop = () => {
        clearTimeout(batas);
        stream.getTracks().forEach((t) => t.stop());
        setAudio(URL.createObjectURL(new Blob(bagian, { type: r.mimeType })));
        setAktif(false);
      };
      rec.current = r;
      r.start();
      setAktif(true);
    } catch { setErr("Mikrofon tidak bisa dipakai. Cek izin browser."); }
  }

  if (s.status !== "in") return <main className="wrap"><p>Memuat...</p></main>;
  if (!b) return <main className="wrap"><p>Bahasa tidak ditemukan.</p></main>;
  return (
    <main className="wrap">
      <header className="bar"><Link href="/">Kembali</Link></header>
      <h1>{b.nama}</h1>
      <p>{b.singkat}</p>
      <dl className="card">
        {([["Jenis", b.jenis], ["Pembuat", b.pembuat], ["Lahir", b.lahir], ["Tempat", b.tempat], ["Status", b.status], ["Alasan dibuat", b.alasan]] as const).map(([k, v]) => (
          <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
        ))}
      </dl>
      <h2>Pengucapan</h2>
      <button className="gbtn wide" onClick={rekam}>{aktif ? "Berhenti" : "Rekam (maks 30 detik)"}</button>
      {audio && <><audio controls src={audio} /><p className="note">Baru pratinjau, belum tersimpan.</p></>}
      {err && <p className="err">{err}</p>}
    </main>
  );
}
