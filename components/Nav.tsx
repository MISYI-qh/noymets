"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useT } from "@/lib/ui";

export default function Nav() {
  const p = usePathname();
  const t = useT();
  const item = [
    ["/", t("Beranda", "Home"), "M4 11l8-7 8 7v9H4z"],
    ["/cari", t("Cari", "Search"), "M11 4a7 7 0 100 14 7 7 0 000-14zm5 12l4 4"],
    ["/buat", t("Buat", "Create"), "M12 5v14M5 12h14"],
    ["/notifikasi", t("Notifikasi", "Alerts"), "M6 16v-5a6 6 0 0112 0v5l2 2H4zM10 21h4"],
    ["/profil", t("Profil", "Profile"), "M12 4a4 4 0 100 8 4 4 0 000-8zM5 20c1-5 13-5 14 0"],
  ];
  return (
    <nav className="nav">
      {item.map(([href, label, d]) => (
        <Link key={href} href={href} aria-label={label} aria-current={p === href ? "page" : undefined}>
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
        </Link>
      ))}
    </nav>
  );
}
