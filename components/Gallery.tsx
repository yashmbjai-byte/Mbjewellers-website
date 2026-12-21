"use client";
import { useState } from "react";
import Image from "next/image";
import type { Media } from "@/lib/types";
export default function Gallery({ media, name }: { media: Media[]; name: string }) {
  const [idx, setIdx] = useState(0);
  if (media.length === 0) return <div className="gallery-main placeholder"><span className="ph-mb">MB</span><span>Photo coming soon</span></div>;
  const cur = media[Math.min(idx, media.length - 1)];
  return (
    <div>
      {cur.kind === "video"
        ? <video className="gallery-main" src={cur.url} controls playsInline />
        : <Image className="gallery-main" src={cur.url} alt={name} width={900} height={900} priority />}
      {media.length > 1 && (
        <div className="thumbs">
          {media.map((m, i) => (
            <button key={m.id} className={i === idx ? "on" : ""} onClick={() => setIdx(i)} aria-label={`View ${i + 1}`}>
              {m.kind === "video" ? <span>▶</span> : <Image src={m.url} alt="" width={140} height={140} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
