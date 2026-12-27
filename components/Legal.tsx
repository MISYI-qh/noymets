"use client";
import Head from "@/components/Head";
import { LEGAL } from "@/lib/legal";
import { useT } from "@/lib/ui";

export default function Halaman({ slug }: { slug: string }) {
  const t = useT();
  const h = LEGAL[slug];
  return (
    <main className="wrap">
      <Head judul={t(...h.judul)} />
      {h.isi.map((p) => <p key={p[0]}>{t(...p)}</p>)}
    </main>
  );
}
