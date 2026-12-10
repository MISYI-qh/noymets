import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { docs, UPDATED } from "@/lib/legal";

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(docs).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: docs[slug]?.title ?? "noymets" };
}

export default async function Halaman({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const d = docs[slug];
  if (!d) notFound();
  return (
    <article className="doc">
      <nav>
        <Link href="/">
          <img src="/logo.png" alt="" />
          noymets
        </Link>
        <Link href="/">Kembali</Link>
      </nav>
      <h1>{d.title}</h1>
      <p className="date">Diperbarui {UPDATED}</p>
      <p>{d.intro}</p>
      {d.sections.map(([h, p]) => (
        <section key={h}>
          <h2>{h}</h2>
          <p>{p}</p>
        </section>
      ))}
      <div className="others">
        {Object.entries(docs)
          .filter(([s]) => s !== slug)
          .map(([s, x]) => (
            <Link key={s} href={`/${s}`}>
              {x.title}
            </Link>
          ))}
      </div>
    </article>
  );
}
