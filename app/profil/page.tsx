"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useData } from "@/lib/api";
import { useSession } from "@/lib/session";

export default function Saya() {
  const router = useRouter();
  const s = useSession();
  const { data } = useData<{ username: string | null }>(s.status === "in" ? "me" : null);
  useEffect(() => {
    if (s.status === "out") router.replace("/masuk");
    if (s.status === "new") router.replace("/daftar");
    if (data?.username) router.replace(`/u/${encodeURIComponent(data.username)}`);
  }, [s.status, data, router]);
  return <main className="wrap"><p>...</p></main>;
}
