"use client";
import { useEffect, useState } from "react";
import { api, media } from "@/lib/api";
import { useT } from "@/lib/ui";

const IKON = {
  suka: "M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z",
  sorot: "M12 3l2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2z",
  simpan: "M6 4h12v17l-6-4-6 4z",
};

export default function Aksi({ id, nama, awal, suka, berkas }: { id: string; nama: string; awal: string[]; suka: number; berkas: string[] }) {
  const t = useT();
  const [on, setOn] = useState<string[]>(awal);
  const [err, setErr] = useState("");
  useEffect(() => setOn(awal), [awal]);
  async function ubah(k: keyof typeof IKON) {
    const nyala = !on.includes(k);
    try {
      await api("aksi", { id, kind: k, on: nyala });
      setOn(nyala ? [...on, k] : on.filter((x) => x !== k));
      // Berkas media bahasa tersimpan ikut diunduh ke perangkat.
      if (k === "simpan" && nyala && berkas.length) await (await caches.open("noymets-simpan")).addAll(berkas.map(media));
    } catch (e) { setErr((e as Error).message); }
  }
  const jumlah = suka + Number(on.includes("suka")) - Number(awal.includes("suka"));
  const label = { suka: `${jumlah} ${t("Suka", "Likes")}`, sorot: t("Sorot", "Highlight"), simpan: t("Simpan", "Save") };
  return (
    <div className="row">
      {(Object.keys(IKON) as (keyof typeof IKON)[]).map((k) => (
        <button key={k} className="chip" aria-pressed={on.includes(k)} onClick={() => ubah(k)}>
          <svg viewBox="0 0 24 24" width="18" height="18" strokeWidth="1.8" strokeLinejoin="round" fill={on.includes(k) ? (k === "suka" ? "#f0314f" : "currentColor") : "none"} stroke={on.includes(k) && k === "suka" ? "#f0314f" : "currentColor"}><path d={IKON[k]} /></svg>
          {label[k]}
        </button>
      ))}
      <button className="chip" onClick={() => (navigator.share ? navigator.share({ title: nama, url: location.href }) : navigator.clipboard.writeText(location.href)).catch(() => {})}>{t("Bagikan", "Share")}</button>
      {err && <p className="err">{err}</p>}
    </div>
  );
}
