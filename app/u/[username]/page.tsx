"use client";
import { use, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Head from "@/components/Head";
import Daftar from "@/components/Kartu";
import Nav from "@/components/Nav";
import { api, media, useData, type Kartu } from "@/lib/api";
import { kompresGambar } from "@/lib/kompres";
import { useSession } from "@/lib/session";
import { useT } from "@/lib/ui";

type User = { id: string; username: string; name: string; bio: string; foto: string | null; saya: boolean; pengikut: number; diikuti: boolean; bahasa: Kartu[]; interaksi: Kartu[]; simpan: Kartu[] };

export default function Profil({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const t = useT();
  const s = useSession();
  const router = useRouter();
  const { data: u, err, muat } = useData<User>(`user?id=${encodeURIComponent(decodeURIComponent(username))}`);
  const [tab, setTab] = useState<"bahasa" | "interaksi" | "simpan">("bahasa");
  const [pesan, setPesan] = useState("");
  useEffect(() => { if (s.status === "out") router.replace("/masuk"); }, [s.status, router]);

  async function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    try {
      const file = f.get("foto") as File;
      const foto = file.size ? (await api<{ id: string }>("media", await kompresGambar(file))).id : "";
      await api("profil", { name: f.get("name"), bio: f.get("bio"), foto });
      setPesan(t("Tersimpan.", "Saved."));
      muat();
    } catch (x) { setPesan((x as Error).message); }
  }

  if (!u) return <main className="wrap"><Head judul="" /><p className="note">{err || "..."}</p><Nav /></main>;
  const tabs = [["bahasa", t("Bahasa", "Languages")], ["interaksi", t("Interaksi", "Activity")], ...(u.saya ? [["simpan", t("Simpan", "Saved")]] : [])] as [typeof tab, string][];
  return (
    <main className="wrap">
      <Head judul={`@${u.username}`} />
      {u.foto && <img className="pp" src={media(u.foto)} alt="" />}
      <h1>{u.name}</h1>
      <p>{u.bio}</p>
      <p className="note">{u.pengikut} {t("pengikut", "followers")}</p>
      {!u.saya && <button className="chip" aria-pressed={u.diikuti} onClick={() => api("aksi", { id: u.id, kind: "ikuti", on: !u.diikuti }).then(muat).catch((x) => setPesan(x.message))}>{u.diikuti ? t("Mengikuti", "Following") : t("Ikuti", "Follow")}</button>}
      {u.saya && (
        <details>
          <summary>{t("Edit profil", "Edit profile")}</summary>
          <form className="form" onSubmit={simpan}>
            <label className="lbl">{t("Nama", "Name")}<input className="in" name="name" required maxLength={50} defaultValue={u.name} /></label>
            <label className="lbl">Bio<input className="in" name="bio" maxLength={200} defaultValue={u.bio} /></label>
            <label className="lbl">{t("Foto profil", "Profile photo")}<input className="file" name="foto" type="file" accept="image/*" /></label>
            <button className="pri">{t("Simpan", "Save")}</button>
          </form>
        </details>
      )}
      {pesan && <p className="note">{pesan}</p>}
      <div className="row">{tabs.map(([k, l]) => <button key={k} className="chip" aria-pressed={tab === k} onClick={() => setTab(k)}>{l}</button>)}</div>
      <br />
      <Daftar list={u[tab]} />
      <Nav />
    </main>
  );
}
