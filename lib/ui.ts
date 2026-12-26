"use client";
import { useEffect, useState } from "react";

export function useT() {
  const [en, setEn] = useState(false);
  useEffect(() => {
    const baca = () => { const v = localStorage.getItem("bhs") === "en"; setEn(v); document.documentElement.lang = v ? "en" : "id"; };
    baca();
    addEventListener("bhs", baca);
    return () => removeEventListener("bhs", baca);
  }, []);
  return (id: string, eng: string) => (en ? eng : id);
}
export function gantiBahasa() {
  localStorage.setItem("bhs", localStorage.getItem("bhs") === "en" ? "id" : "en");
  dispatchEvent(new Event("bhs"));
}
export function daftarId(k: "suka" | "simpan"): string[] {
  try { return JSON.parse(localStorage.getItem(k) ?? "[]"); } catch { return []; }
}
