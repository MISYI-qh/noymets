"use client";
import { useState } from "react";
import Link from "next/link";
import Nav from "@/components/Nav";
import { useBahasa } from "@/lib/bahasa";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/ui";

export default function Cari() {
  const t = useT();
  const semua = useBahasa();
  const s = useSession();
  const [q, setQ] = useState("");
  const hasil = semua.filter((b) => `${b.nama} ${b.jenis}`.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <main className="wrap">
      <h1>{t("Cari", "Search")}</h1>
      <input className="in" type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label={t("Cari bahasa", "Search languages")} placeholder={t("Cari bahasa", "Search languages")} />
      <p className="note">{t("Pencarian user menyusul.", "User search is coming.")}</p>
      {hasil.map((b) => <Link key={b.id} className="card" href={s.status === "in" ? `/bahasa/${b.id}` : "/masuk"}><h2>{b.nama}</h2><p>{b.singkat}</p></Link>)}
      {!hasil.length && <p>{t("Tidak ditemukan.", "Nothing found.")}</p>}
      <Nav />
    </main>
  );
}
