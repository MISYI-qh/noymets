import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Logo from "@/components/Logo";
import { SENTENCE, slugs } from "@/lib/legal";

export const dynamicParams = false;
export const metadata: Metadata = { title: "noymets" };

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export default async function Halaman({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return (
    <main className="stage">
      <Link href="/" aria-label="noymets" className="logolink">
        <Logo size={150} />
      </Link>
      <p className="sentence">{SENTENCE}</p>
    </main>
  );
}
