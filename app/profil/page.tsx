"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Nav from "@/components/Nav";
import { useBahasa } from "@/lib/bahasa";
import { useSession } from "@/lib/session";
import { daftarId, useT } from "@/lib/ui";

export default function Profil() {
  const t = useT();
  const semua = useBahasa();
  const s = useSession();
  const router = useRouter();
  const [tab, setTab] = useState<"bahasa" | "suka" | "simpan">("bahasa");
  const [ids, setIds] = useState<string[]>([]);
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);
  useEffect(() => setIds(tab === "bahasa" ? [] : daftarId(tab)), [tab]);
  if (s.status !== "in") return <main className="wrap"><p>...</p><Nav /></main>;
  const list = semua.filter((b) => ids.includes(b.id));
  return (
    <main className="wrap">
      <h1>{s.user?.displayName}</h1>
      <div className="row">
        {([["bahasa", t("Bahasa", "Languages")], ["suka", t("Interaksi", "Activity")], ["simpan", t("Simpan", "Saved")]] as const).map(([k, l]) => (
          <button key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>
        ))}
      </div>
      <br />
      {list.map((b) => <Link key={b.id} className="card" href={`/bahasa/${b.id}`}><h2>{b.nama}</h2></Link>)}
      {!list.length && <p className="note">{t("Masih kosong.", "Nothing here yet.")}</p>}
      <Nav />
    </main>
  );
}
