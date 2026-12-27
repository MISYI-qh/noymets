"use client";
import Ikon from "@/components/Ikon";
import { useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { useT } from "@/lib/ui";

export type Komen = { id: string; isi: string; bahasa: string; username: string; balasan: number };

export default function Komentar({ list, bahasa, parent, selesai }: { list: Komen[]; bahasa: string; parent?: string; selesai: () => void }) {
  const t = useT();
  const [isi, setIsi] = useState("");
  const [err, setErr] = useState("");
  async function kirim(e: React.FormEvent) {
    e.preventDefault();
    try { await api("komen", { id: bahasa, isi, parent }); setIsi(""); selesai(); } catch (x) { setErr((x as Error).message); }
  }
  return (
    <>
      {list.map((k) => (
        <div key={k.id} className="card">
          <Link href={`/u/${k.username}`}><b>@{k.username}</b></Link>
          <p>{k.isi}</p>
          <Link href={`/komen/${k.id}`}><small className="balas"><Ikon n="komen" s={16} />{k.balasan} {t("balasan", "replies")}</small></Link>
        </div>
      ))}
      <form className="row" onSubmit={kirim}>
        <input className="in" required maxLength={500} value={isi} onChange={(e) => setIsi(e.target.value)} placeholder={t("Tulis komentar", "Write a comment")} aria-label={t("Tulis komentar", "Write a comment")} />
        <button className="bulat" aria-label={t("Kirim", "Send")}><Ikon n="kirim" /></button>
      </form>
      {err && <p className="err">{err}</p>}
    </>
  );
}
