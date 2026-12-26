"use client";
import { use } from "react";
import Editor from "@/components/Editor";
import { useData } from "@/lib/api";
import type { Bahasa } from "../page";

export default function Ubah({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data, err } = useData<Bahasa>(`bahasa?id=${encodeURIComponent(id)}`);
  if (!data?.milik) return <main className="wrap"><p className="note">{err || "..."}</p></main>;
  return <Editor awal={data} />;
}
