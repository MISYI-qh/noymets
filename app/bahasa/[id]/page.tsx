"use client";
import Suara from "@/components/Suara";
import Ikon from "@/components/Ikon";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Aksi from "@/components/Aksi";
import Head from "@/components/Head";
import Komentar, { type Komen } from "@/components/Komentar";
import { media, useData, type Kartu } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/ui";

export type Bahasa = Kartu & { pembuat: string; alasan: string; isi: string; audio: string[]; username: string; milik: boolean; jumlah_suka: number; aksi: string[]; riwayat: { singkat: string; waktu: string }[] };

export default function Detail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useT();
  const s = useSession();
  const router = useRouter();
  const d = useData<Bahasa>(`bahasa?id=${encodeURIComponent(id)}`);
  const k = useData<Komen[]>(`komen?id=${encodeURIComponent(id)}`);
  const [offline, setOffline] = useState<Bahasa>();
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);
  // Bahasa yang disimpan punya salinan di perangkat untuk dibaca tanpa internet.
  useEffect(() => {
    const kunci = `bahasa:${id}`;
    if (d.data) {
      if (d.data.aksi.includes("simpan")) localStorage.setItem(kunci, JSON.stringify(d.data));
      else localStorage.removeItem(kunci);
    } else if (d.err) {
      const v = localStorage.getItem(kunci);
      if (v) setOffline(JSON.parse(v));
    }
  }, [d.data, d.err, id]);
  const b = d.data ?? offline;
  if (!b) return <main className="wrap"><Head judul="" /><p className={d.err ? "err" : "note"}>{d.err || "..."}</p></main>;
  return (
    <main className="wrap">
      <Head judul={b.nama} />
      {b.logo && <img className="pp" src={media(b.logo)} alt="Logo" />}
      <h1>{b.nama}</h1>
      <p>{b.singkat}</p>
      <Link href={`/u/${b.username}`}><small>@{b.username}</small></Link>
      {b.milik && <> <Link className="chip" href={`/bahasa/${id}/ubah`}><Ikon n="ubah" s={16} />{t("Ubah", "Edit")}</Link></>}
      <Aksi id={id} nama={b.nama} awal={b.aksi} suka={b.jumlah_suka} berkas={[...b.audio, ...(b.logo ? [b.logo] : [])]} />
      <br />
      <dl className="card">
        {([[t("Jenis", "Type"), b.jenis], [t("Pembuat", "Creator"), b.pembuat], [t("Lahir", "Born"), b.lahir], [t("Tempat", "Place"), b.tempat], ["Status", b.status], [t("Alasan dibuat", "Why it exists"), b.alasan]] as const).map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}
      </dl>
      <div className="hasil">
        {b.isi.split(/(\[audio \d+\])/).map((p, i) => {
          const m = p.match(/^\[audio (\d+)\]$/);
          const src = m && b.audio[Number(m[1]) - 1];
          return src ? <Suara key={i} src={media(src)} /> : <span key={i}>{p}</span>;
        })}
      </div>
      {b.riwayat.length > 0 && <details><summary>{t("Riwayat perubahan", "Edit history")}</summary>{b.riwayat.map((r) => <p key={r.waktu}><small>{new Date(r.waktu).toLocaleString()}</small><br />{r.singkat}</p>)}</details>}
      <h2>{t("Komentar", "Comments")}</h2>
      <Komentar list={k.data ?? []} bahasa={id} selesai={k.muat} />
    </main>
  );
}
