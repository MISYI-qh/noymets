"use client";
import Ikon from "@/components/Ikon";
import { useState } from "react";
import Link from "next/link";
import Daftar from "@/components/Kartu";
import Nav from "@/components/Nav";
import { useData, type Kartu } from "@/lib/api";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/ui";

export default function Cari() {
  const t = useT();
  const s = useSession();
  const [q, setQ] = useState("");
  const e = encodeURIComponent(q.trim());
  const b = useData<Kartu[]>(`bahasa?q=${e}`);
  const u = useData<{ username: string; name: string }[]>(s.status === "in" && q.trim() ? `user?q=${e}` : null);
  return (
    <main className="wrap">
      <h1>{t("Cari", "Search")}</h1>
      <div className="kotak-cari"><Ikon n="cari" /><input className="in" type="search" value={q} onChange={(x) => setQ(x.target.value)} placeholder={t("Cari bahasa atau user", "Search languages or users")} aria-label={t("Cari", "Search")} /></div>
      {q.trim() && u.data?.map((x) => <Link key={x.username} className="card" href={`/u/${x.username}`}><b>{x.name}</b><p>@{x.username}</p></Link>)}
      <Daftar list={b.data} tamu={s.status !== "in"} />
      <Nav />
    </main>
  );
}
