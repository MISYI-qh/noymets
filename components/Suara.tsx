"use client";
import { useRef, useState } from "react";
import Ikon from "@/components/Ikon";

export default function Suara({ src, label }: { src: string; label?: string }) {
  const ref = useRef<HTMLAudioElement>(null);
  const [main, setMain] = useState(false);
  const [p, setP] = useState(0);
  return (
    <span className="suara">
      <audio ref={ref} src={src} preload="none" onPlay={() => setMain(true)} onPause={() => setMain(false)} onEnded={() => setP(0)}
        onTimeUpdate={(e) => { const a = e.currentTarget; if (Number.isFinite(a.duration) && a.duration) setP(a.currentTime / a.duration); }} />
      <button type="button" aria-label={main ? "Pause" : "Play"} onClick={() => (main ? ref.current?.pause() : ref.current?.play().catch(() => {}))}>
        <Ikon n={main ? "jeda" : "putar"} s={15} isi={!main} />
      </button>
      <span className={main ? "gelombang main" : "gelombang"} aria-hidden="true">
        {[7, 13, 9, 17, 11, 15, 8, 18, 10, 14, 7, 12].map((h, i) => <i key={i} style={{ height: h, animationDelay: `${i * 0.07}s`, opacity: i / 12 < p ? 1 : 0.35 }} />)}
      </span>
      {label && <small>{label}</small>}
    </span>
  );
}
