"use client";
import Link from "next/link";
import { media, type Kartu } from "@/lib/api";
import { useT } from "@/lib/ui";

export default function Daftar({ list, tamu }: { list?: Kartu[]; tamu?: boolean }) {
  const t = useT();
  if (!list) return <p className="note">...</p>;
  if (!list.length) return <p className="note">{t("Belum ada bahasa.", "No languages yet.")}</p>;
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
