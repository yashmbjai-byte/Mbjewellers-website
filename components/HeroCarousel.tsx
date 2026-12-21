"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
export type HeroSlide = { url: string; label: string; href: string };
export default function HeroCarousel({ slides }: { slides: HeroSlide[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const paused = useRef(false);
  useEffect(() => {
    if (slides.length < 2) return;
    const t = setInterval(() => {
      if (paused.current || !ref.current) return;
      const el = ref.current;
      const next = (Math.round(el.scrollLeft / el.clientWidth) + 1) % slides.length;
      el.scrollTo({ left: next * el.clientWidth, behavior: "smooth" });
    }, 3200);
    return () => clearInterval(t);
  }, [slides.length]);
  if (!slides.length) return null;
  return (
    <div className="hero-carousel-wrap">
      <div ref={ref} className="hero-carousel"
        onScroll={e => setIdx(Math.round(e.currentTarget.scrollLeft / e.currentTarget.clientWidth))}
        onTouchStart={() => { paused.current = true; }}
        onTouchEnd={() => { setTimeout(() => { paused.current = false; }, 4000); }}>
        {slides.map((s, i) => (
          <Link key={s.href + i} href={s.href} className="hero-slide">
            <Image src={s.url} alt={s.label} width={640} height={760} priority={i === 0} />
            <span className="hero-slide-label">{s.label}</span>
          </Link>
        ))}
      </div>
      <div className="hero-dots">
        {slides.map((s, i) => (
          <button key={i} aria-label={s.label} className={i === idx ? "on" : ""}
            onClick={() => ref.current?.scrollTo({ left: i * ref.current.clientWidth, behavior: "smooth" })} />
        ))}
      </div>
    </div>
  );
}
