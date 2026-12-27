"use client";
import Ikon from "@/components/Ikon";
import Link from "next/link";
import Nav from "@/components/Nav";
import { useData } from "@/lib/api";
import { useT } from "@/lib/ui";

export default function Notifikasi() {
  const t = useT();
  const { data, err } = useData<{ id: number; kind: string; username: string; link: string }[]>("notif");
  const aksi: Record<string, string> = { suka: t("menyukai bahasamu", "liked your language"), sorot: t("menyorot bahasamu", "highlighted your language"), komen: t("mengomentari bahasamu", "commented on your language"), ikuti: t("mulai mengikutimu", "started following you") };
  return (
    <main className="wrap">
      <h1>{t("Notifikasi", "Notifications")}</h1>
      {err && <p className="err">{err}</p>}
      {data && !data.length && <p className="note">{t("Belum ada notifikasi.", "No notifications yet.")}</p>}
      {data?.map((n) => <Link key={n.id} className="card notif" href={n.link}><span className="bulat"><Ikon n={n.kind === "suka" ? "suka" : n.kind === "sorot" ? "sorot" : n.kind === "komen" ? "komen" : "orang"} /></span><span><b>@{n.username}</b> {aksi[n.kind]}</span></Link>)}
      <Nav />
    </main>
  );
}
