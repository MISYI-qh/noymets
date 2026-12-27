"use client";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/ui";

function Lembar({ judul, tutup, children }: { judul: string; tutup: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} className="lembar" onClose={tutup} onClick={(e) => e.target === ref.current && ref.current?.close()} aria-label={judul}>
      <div className="isi-lembar">
        <span className="pegangan" />
        <h2>{judul}</h2>
        {children}
      </div>
    </dialog>
  );
}

export function PilihNegara({ value, list, onChange }: { value: string; list: { c: string; n: string }[]; onChange: (v: string) => void }) {
  const t = useT();
  const [buka, setBuka] = useState(false);
  const [q, setQ] = useState("");
  return (
    <>
      <button type="button" className="in pemicu" onClick={() => { setQ(""); setBuka(true); }}>{list.find((x) => x.c === value)?.n ?? t("Pilih negara", "Choose country")}</button>
      {buka && (
        <Lembar judul={t("Negara", "Country")} tutup={() => setBuka(false)}>
          <input className="in" type="search" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} placeholder={t("Cari negara", "Search country")} />
          <div className="gulung">
            {list.filter((x) => x.n.toLowerCase().includes(q.toLowerCase())).map((x) => (
              <button type="button" key={x.c} className="opsi" aria-pressed={x.c === value} onClick={() => { onChange(x.c); setBuka(false); }}>{x.n}</button>
            ))}
          </div>
        </Lembar>
      )}
    </>
  );
}

export function PilihTanggal({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const t = useT();
  const [buka, setBuka] = useState(false);
  const [y, setY] = useState(2000);
  const [m, setM] = useState(1);
  const [d, setD] = useState(1);
  const bahasa = t("id", "en");
  const bulan = (i: number) => new Date(2000, i - 1, 1).toLocaleDateString(bahasa, { month: "long" });
  const hari = new Date(y, m, 0).getDate();
  const kini = new Date().getFullYear();
  const hasil = `${y}-${String(m).padStart(2, "0")}-${String(Math.min(d, hari)).padStart(2, "0")}`;
  const kolom = (label: string, n: number[], pilih: number, set: (v: number) => void, nama: (v: number) => React.ReactNode = String) => (
    <div className="gulung kolom" role="group" aria-label={label}>
      {n.map((v) => <button type="button" key={v} className="opsi" aria-pressed={v === pilih} ref={v === pilih ? (el) => el?.scrollIntoView({ block: "nearest" }) : undefined} onClick={() => set(v)}>{nama(v)}</button>)}
    </div>
  );
  return (
    <>
      <button type="button" className="in pemicu" onClick={() => setBuka(true)}>{value ? new Date(`${value}T00:00`).toLocaleDateString(bahasa, { dateStyle: "long" }) : t("Pilih tanggal", "Choose date")}</button>
      {buka && (
        <Lembar judul={t("Tanggal lahir", "Date of birth")} tutup={() => setBuka(false)}>
          <div className="tiga">
            {kolom(t("Tanggal", "Day"), Array.from({ length: hari }, (_, i) => i + 1), Math.min(d, hari), setD)}
            {kolom(t("Bulan", "Month"), Array.from({ length: 12 }, (_, i) => i + 1), m, setM, bulan)}
            {kolom(t("Tahun", "Year"), Array.from({ length: 120 }, (_, i) => kini - i), y, setY)}
          </div>
          <button type="button" className="pri" onClick={() => { onChange(hasil); setBuka(false); }}>{t("Pakai tanggal ini", "Use this date")}</button>
        </Lembar>
      )}
    </>
  );
}
