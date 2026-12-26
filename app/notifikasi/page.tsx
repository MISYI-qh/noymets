"use client";
import Nav from "@/components/Nav";
import { useT } from "@/lib/ui";

export default function Notifikasi() {
  const t = useT();
  return <main className="wrap"><h1>{t("Notifikasi", "Notifications")}</h1><p className="note">{t("Belum ada notifikasi.", "No notifications yet.")}</p><Nav /></main>;
}
