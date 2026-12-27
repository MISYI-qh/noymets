import { notFound } from "next/navigation";
import Halaman from "@/components/Legal";
import { slugs } from "@/lib/legal";

export const dynamicParams = false;

export function generateStaticParams() {
  return slugs.map((slug) => ({ slug }));
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!slugs.includes(slug)) notFound();
  return <Halaman slug={slug} />;
}
