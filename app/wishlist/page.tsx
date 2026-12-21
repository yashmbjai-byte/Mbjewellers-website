"use client";
import { useEffect, useState } from "react";
import ProductCard from "@/components/ProductCard";
import BackButton from "@/components/BackButton";
import { readWishlist } from "@/components/WishlistButton";
import type { PublicPiece } from "@/lib/types";
import { productUrl, weightSummary } from "@/lib/format";
export default function WishlistPage() {
  const [pieces, setPieces] = useState<PublicPiece[]>([]);
  useEffect(() => {
    fetch("/api/pieces").then(r => r.json()).then((all: PublicPiece[]) => {
      const codes = readWishlist(); setPieces(all.filter(p => codes.includes(p.code)));
    }).catch(() => setPieces([]));
  }, []);
  const enquiry = pieces.length
    ? `https://wa.me/919448739514?text=${encodeURIComponent(["Hello M.B.Jewellers, I am interested in these designs:", ...pieces.map(p => `${p.name} — Code ${p.code} — ${weightSummary(p)}\n${productUrl(p.code)}`)].join("\n\n"))}`
    : "#";
  return (
    <section className="section">
      <BackButton /><h2>My Wishlist</h2>
      {pieces.length === 0 ? <p style={{ textAlign: "center" }}>Your wishlist is empty. Tap the heart on any design to save it here.</p>
        : <><div className="grid">{pieces.map(p => <ProductCard key={p.id} piece={p} />)}</div>
          <p style={{ textAlign: "center", marginTop: "2rem" }}><a className="btn wa" href={enquiry} target="_blank" rel="noreferrer">Enquire All on WhatsApp</a></p></>}
    </section>
  );
}
