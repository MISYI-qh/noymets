"use client";
import { use } from "react";
import Link from "next/link";
import Head from "@/components/Head";
import Komentar, { type Komen } from "@/components/Komentar";
import { useData } from "@/lib/api";
import { useT } from "@/lib/ui";

export default function HalamanKomen({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const t = useT();
  const { data, err, muat } = useData<Komen[]>(`komen?komen=${encodeURIComponent(id)}`);
  const utama = data?.find((k) => k.id === id);
  return (
    <main className="wrap">
      <Head judul={t("Komentar", "Comment")} />
      {err && <p className="err">{err}</p>}
      {utama && (
        <>
          <div className="card"><Link href={`/u/${utama.username}`}><b>@{utama.username}</b></Link><p>{utama.isi}</p><Link href={`/bahasa/${utama.bahasa}`}><small>{t("Lihat bahasa", "View language")}</small></Link></div>
          <Komentar list={data!.filter((k) => k.id !== id)} bahasa={utama.bahasa} parent={id} selesai={muat} />
        </>
      )}
    </main>
  );
}
