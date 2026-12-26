"use client";
import { useCallback, useEffect, useState } from "react";
import { getFirebaseAuth } from "@/lib/firebase";

export async function api<T = unknown>(path: string, body?: unknown): Promise<T> {
  const a = getFirebaseAuth();
  await a.authStateReady();
  const t = await a.currentUser?.getIdToken();
  const file = body instanceof Blob;
  const r = await fetch(`/api/${path}`, {
    method: body ? "POST" : "GET",
    cache: "no-store",
    headers: { ...(t && { authorization: `Bearer ${t}` }), ...(file && { "content-type": body.type }) },
    body: body ? (file ? body : JSON.stringify(body)) : undefined,
  });
  const j = await r.json().catch(() => null);
  if (!r.ok) throw new Error(j?.error ?? `Error ${r.status}`);
  return j as T;
}

export function useData<T>(path: string | null) {
  const [data, setData] = useState<T>();
  const [err, setErr] = useState("");
  const muat = useCallback(() => {
    if (path) api<T>(path).then((d) => { setData(d); setErr(""); }).catch((e) => setErr(e.message));
  }, [path]);
  useEffect(muat, [muat]);
  return { data, err, muat };
}
export type Kartu = { id: string; nama: string; jenis: string; singkat: string; lahir: string; tempat: string; status: string; logo: string | null };
export const media = (id: string) => `/api/media?id=${id}`;
