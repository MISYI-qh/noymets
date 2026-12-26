"use client";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/ui";

export default function Head({ judul }: { judul: string }) {
  const router = useRouter();
  const t = useT();
  return (
    <header className="bar">
      <button className="ib" aria-label={t("Kembali", "Back")} onClick={() => (history.length > 1 ? router.back() : router.push("/"))}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
      </button>
      <b>{judul}</b><span className="ib" />
    </header>
  );
}
