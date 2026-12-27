const P = {
  cari: "M11 4a7 7 0 100 14 7 7 0 000-14zm5 12l4 4",
  tambah: "M12 5v14M5 12h14",
  mik: "M12 3a3 3 0 00-3 3v6a3 3 0 006 0V6a3 3 0 00-3-3zM6 11a6 6 0 0012 0M12 17v4",
  berkas: "M9 18V5l11-2v13M9 18a3 3 0 11-6 0 3 3 0 016 0zm11-2a3 3 0 11-6 0 3 3 0 016 0z",
  henti: "M7 7h10v10H7z",
  putar: "M8 5l11 7-11 7z",
  jeda: "M8 5v14M16 5v14",
  kirim: "M4 12l16-8-6 16-3-6z",
  bagikan: "M12 15V3M8 7l4-4 4 4M5 12v8h14v-8",
  komen: "M4 5h16v11H9l-5 4z",
  orang: "M12 4a4 4 0 100 8 4 4 0 000-8zM5 20c1-5 13-5 14 0",
  suka: "M12 20S4 15 4 9a4 4 0 018-1 4 4 0 018 1c0 6-8 11-8 11z",
  sorot: "M5 9h14l-4 7H9zM9.5 18.5h5v1a2.5 2.5 0 01-5 0z",
  ubah: "M4 20l1-5L16 4l4 4L9 19z",
  buku: "M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1zM12 6v14",
};
export type Nama = keyof typeof P;
export default function Ikon({ n, s = 20, isi }: { n: Nama; s?: number; isi?: boolean }) {
  return <svg viewBox="0 0 24 24" width={s} height={s} fill={isi ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={P[n]} /></svg>;
}
