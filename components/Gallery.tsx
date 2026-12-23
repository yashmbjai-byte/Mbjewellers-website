"use client";
import { useRef, useState } from "react";
import Image from "next/image";
import type { Media } from "@/lib/types";

export default function Gallery({ media, name }: { media: Media[]; name: string }) {
  const [idx, setIdx] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const track = useRef<HTMLDivElement>(null);
  const touch = useRef<{ d: number; s: number; x: number; y: number; px: number; py: number } | null>(null);

  if (media.length === 0) return <div className="gallery-main placeholder"><span className="ph-mb">MB</span><span>Photo coming soon</span></div>;

  const onScroll = () => {
    const el = track.current; if (!el) return;
    setIdx(Math.round(el.scrollLeft / el.clientWidth));
  };
  const go = (i: number) => track.current?.scrollTo({ left: i * track.current.clientWidth, behavior: "smooth" });
  const openZoom = (i: number) => { setIdx(i); setScale(1); setPos({ x: 0, y: 0 }); setZoom(true); };
  const dist = (t: React.TouchList) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);

  return (
    <div>
      <div className="gallery-swipe" ref={track} onScroll={onScroll}>
        {media.map((m, i) => (
          <div className="gallery-slide" key={m.id}>
            {m.kind === "video"
              ? <video className="gallery-main" src={m.url} controls playsInline />
              : <button className="gallery-imgbtn" onClick={() => openZoom(i)} aria-label="Tap to zoom">
                  <Image className="gallery-main" src={m.url} alt={name} width={1200} height={1200} priority={i === 0} />
                  <span className="zoom-hint">Tap to zoom</span>
                </button>}
          </div>
        ))}
      </div>
      {media.length > 1 && (
        <>
          <div className="gallery-dots">{media.map((m, i) => <button key={m.id} className={i === idx ? "on" : ""} onClick={() => go(i)} aria-label={`Photo ${i + 1}`} />)}</div>
          <div className="thumbs">
            {media.map((m, i) => (
              <button key={m.id} className={i === idx ? "on" : ""} onClick={() => go(i)} aria-label={`View ${i + 1}`}>
                {m.kind === "video" ? <span>▶</span> : <Image src={m.url} alt="" width={140} height={140} />}
              </button>
            ))}
          </div>
        </>
      )}
      {zoom && media[idx]?.kind !== "video" && (
        <div className="zoom-overlay"
          onTouchStart={e => {
            if (e.touches.length === 2) touch.current = { d: dist(e.touches), s: scale, x: pos.x, y: pos.y, px: 0, py: 0 };
            else if (e.touches.length === 1) touch.current = { d: 0, s: scale, x: pos.x, y: pos.y, px: e.touches[0].clientX, py: e.touches[0].clientY };
          }}
          onTouchMove={e => {
            const t = touch.current; if (!t) return;
            if (e.touches.length === 2 && t.d) setScale(Math.min(5, Math.max(1, t.s * dist(e.touches) / t.d)));
            else if (e.touches.length === 1 && scale > 1) setPos({ x: t.x + e.touches[0].clientX - t.px, y: t.y + e.touches[0].clientY - t.py });
          }}
          onDoubleClick={() => { if (scale > 1) { setScale(1); setPos({ x: 0, y: 0 }); } else setScale(2.5); }}>
          <button className="zoom-close" onClick={() => setZoom(false)} aria-label="Close">✕</button>
          <div className="zoom-count">{idx + 1} / {media.length}</div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media[idx].url} alt={name} draggable={false}
            style={{ transform: `translate(${pos.x}px,${pos.y}px) scale(${scale})` }} />
          <div className="zoom-help">Pinch or double-tap to zoom · drag to move</div>
          {media.length > 1 && <>
            <button className="zoom-nav left" onClick={() => openZoom((idx - 1 + media.length) % media.length)} aria-label="Previous">‹</button>
            <button className="zoom-nav right" onClick={() => openZoom((idx + 1) % media.length)} aria-label="Next">›</button>
          </>}
        </div>
      )}
    </div>
  );
}
