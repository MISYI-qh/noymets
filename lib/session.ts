"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase";

export type Session = { status: "loading" | "out" | "new" | "in" | "error"; user?: User };

export function useSession(): Session {
  const [s, setS] = useState<Session>({ status: "loading" });
  useEffect(() => {
    return onAuthStateChanged(getFirebaseAuth(), async (u) => {
      if (!u) return setS({ status: "out" });
      try {
        const t = await u.getIdToken();
        const r = await fetch("/api/me", { headers: { authorization: `Bearer ${t}` }, cache: "no-store" });
        if (!r.ok) throw new Error();
        const j = (await r.json()) as { registered: boolean };
        setS({ status: j.registered ? "in" : "new", user: u });
      } catch {
        setS({ status: "error", user: u });
      }
    });
  }, []);
  return s;
}
