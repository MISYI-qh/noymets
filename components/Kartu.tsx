"use client";
import Ikon from "@/components/Ikon";
import Link from "next/link";
import { media, type Kartu } from "@/lib/api";
import { useT } from "@/lib/ui";

export default function Daftar({ list, tamu }: { list?: Kartu[]; tamu?: boolean }) {
  const t = useT();
  if (!list) return <>{[0, 1, 2].map((i) => <div key={i} className="kerangka" />)}</>;
  if (!list.length) return (
    <div className="kosong">
      <Ikon n="buku" s={38} />
      <p>{t("Belum ada bahasa.", "No languages yet.")}</p>
      <Link className="chip" href={tamu ? "/masuk" : "/buat"}><Ikon n="tambah" />{t("Buat bahasa pertama", "Create the first one")}</Link>
    </div>
  );
  return (
    <>
      {list.map((b) => (
        <Link key={b.id} className="card" href={tamu ? "/masuk" : `/bahasa/${b.id}`}>
          {b.logo && <img className="pp" src={media(b.logo)} alt="" />}
          <small> {b.jenis} · {b.status}</small>
          <h2>{b.nama}</h2>
          <p>{b.singkat}</p>
          <small>{b.tempat} · {b.lahir}</small>
        </Link>
      ))}
    </>
  );
}
