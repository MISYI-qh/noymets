"use client";
import { useEffect, useState } from "react";
import { daftarId, useT } from "@/lib/ui";

export default function Aksi({ id, nama }: { id: string; nama: string }) {
  const t = useT();
  const [v, setV] = useState({ suka: false, simpan: false });
  useEffect(() => setV({ suka: daftarId("suka").includes(id), simpan: daftarId("simpan").includes(id) }), [id]);
  function ubah(k: "suka" | "simpan") {
    const l = daftarId(k);
    localStorage.setItem(k, JSON.stringify(v[k] ? l.filter((x) => x !== id) : [...l, id]));
    setV({ ...v, [k]: !v[k] });
  }
  async function bagikan() {
    const url = location.href;
    try { if (navigator.share) await navigator.share({ title: nama, url }); else await navigator.clipboard.writeText(url); } catch {}
  }
  return (
    <div className="row">
      <button className="chip" aria-pressed={v.suka} onClick={() => ubah("suka")}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill={v.suka ? "#f0314f" : "none"} stroke={v.suka ? "#f0314f" : "currentColor"} strokeWidth="2"><path d="M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z" /></svg> {t("Suka", "Like")}
      </button>
      <button className="chip" aria-pressed={v.simpan} onClick={() => ubah("simpan")}>{v.simpan ? t("Tersimpan", "Saved") : t("Simpan", "Save")}</button>
      <button className="chip" onClick={bagikan}>{t("Bagikan", "Share")}</button>
    </div>
  );
}
