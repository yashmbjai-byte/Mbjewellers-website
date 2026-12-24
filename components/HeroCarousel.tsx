"use client";
import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
export type HeroSlide = { url: string; label: string; href: string };
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const [idx, setIdx] = useState(0);
  const pausedUntil = useRef(0);
  const touchX = useRef<number | null>(null);
  const n = slides.length;
  const go = useCallback((d: number) => setIdx(i => (i + d + n) % n), [n]);
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => { if (Date.now() > pausedUntil.current) go(1); }, 2000);
    return () => clearInterval(t);
  }, [go, n]);
  if (!n) return null;
  const pos = (i: number) => {
    let d = i - idx;
    if (d > n / 2) d -= n;
    if (d < -n / 2) d += n;
    return d;
  };
  return (
    <div className="coverflow-wrap">
      <div className="coverflow"
        onTouchStart={e => { touchX.current = e.touches[0].clientX; pausedUntil.current = Date.now() + 6000; }}
        onTouchEnd={e => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}>
        {slides.map((s, i) => {
          const d = pos(i);
          if (Math.abs(d) > 1) return null;
          const cls = d === 0 ? "cf-center" : d < 0 ? "cf-left" : "cf-right";
          return (
            <Link key={s.href + i} href={s.href} className={`cf-card ${cls}`}
              onClick={e => { if (d !== 0) { e.preventDefault(); setIdx(i); pausedUntil.current = Date.now() + 6000; } }}>
              <Image src={s.url} alt={s.label} width={560} height={700} sizes="(max-width:700px) 75vw, 360px" quality={72} priority={i === 0} />
              {d === 0 && <span className="hero-slide-label">{s.label}</span>}
            </Link>
          );
        })}
      </div>
      <div className="hero-dots">
        {slides.map((s, i) => (
          <button key={i} aria-label={s.label} className={i === idx ? "on" : ""}
            onClick={() => { setIdx(i); pausedUntil.current = Date.now() + 6000; }} />
        ))}
      </div>
    </div>
  );
}
