import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import ProductCard from "@/components/ProductCard";
import BackButton from "@/components/BackButton";
import WishlistButton from "@/components/WishlistButton";
import ShareButton from "@/components/ShareButton";
import { getCatalogue } from "@/lib/store";
import { productUrl, weightLines, weightSummary, whatsappEnquiry } from "@/lib/format";

async function findPiece(code: string) {
  const { categories, pieces } = await getCatalogue();
  const piece = pieces.find(p => p.code.toLowerCase() === decodeURIComponent(code).toLowerCase());
  return { piece, categories, pieces };
}
export async function generateMetadata({ params }: { params: Promise<{ code: string }> }): Promise<Metadata> {
  const { code } = await params;
  const { piece } = await findPiece(code);
  if (!piece) return { title: "M.B.Jewellers" };
  const img = piece.media.find(m => m.kind === "image")?.url;
  const title = `${piece.name} (${piece.code}) — M.B.Jewellers`;
  const description = `${piece.name}, ${weightSummary(piece)}. Enquire on WhatsApp 9448739514.`;
  return { title, description,
    openGraph: { title, description, url: productUrl(piece.code), type: "website",
      images: img ? [{ url: img.startsWith("http") ? img : `https://mbjewellersmysore.com${img}` }] : [] },
    twitter: { card: "summary_large_image", title, description } };
}
export default async function PiecePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { piece, categories, pieces } = await findPiece(code);
  if (!piece) notFound();
  const cat = categories.find(c => c.id === piece.categoryId);
  const related = pieces.filter(p => p.categoryId === piece.categoryId && p.id !== piece.id).slice(0, 4);
  const similarAvailable = pieces.filter(p => p.categoryId === piece.categoryId && p.status === "available" && p.id !== piece.id);
  const sold = piece.status === "sold";
  return (
    <section className="section">
      <BackButton fallback={cat ? `/category/${cat.slug}` : "/"} />
      <div className="piece-layout">
        <Gallery media={piece.media} name={piece.name} />
        <div>
          <h2 style={{ textAlign: "left", marginTop: 0 }}>{piece.name}</h2>
          {sold && <p className="sold-note" style={{ fontSize: "1.1rem" }}>Sold — Look for similar design · Can be made on order</p>}
          <div className="spec"><span>Code</span><strong>{piece.code}</strong></div>
          {cat && <div className="spec"><span>Category</span><Link href={`/category/${cat.slug}`}>{cat.name}</Link></div>}
          <div className="spec"><span>Purity</span><strong>{piece.purity} (916 hallmark)</strong></div>
          {weightLines(piece).map(l => <div className="spec" key={l.label}><span>{l.label}</span><strong>{l.value}</strong></div>)}
          {piece.details?.split("\n").filter(Boolean).map(line => { const [label,...rest]=line.split(" - "); return <div className="spec" key={line}><span>{label}</span><strong>{rest.join(" - ")}</strong></div>; })}
          <div className="spec"><span>Status</span><strong>{sold ? "Sold" : "Available"}</strong></div>
          <p style={{ display: "flex", gap: ".7rem", flexWrap: "wrap", marginTop: "1.4rem", position: "relative" }}>
            {sold ? (
              <>
                <Link className="btn gold" href={cat ? `/category/${cat.slug}?available=1` : "/search?available=1"}>Look for Similar Design</Link>
                <a className="btn wa" href={whatsappEnquiry(piece, true)} target="_blank" rel="noreferrer">Can Be Made on Order — Enquire on WhatsApp</a>
              </>
            ) : (
              <a className="btn wa" href={whatsappEnquiry(piece)} target="_blank" rel="noreferrer">Enquire on WhatsApp</a>
            )}
            <ShareButton code={piece.code} name={piece.name} weight={weightSummary(piece)} />
            <WishlistButton code={piece.code} />
          </p>
          <p>Pan-India prepaid orders · Safe and Secure Delivery through our trusted logistics partner. Shipping charges are confirmed on WhatsApp before payment.</p>
          <p>Visit us: 32, Vivekananda Circle, Kuvempunagar, Mysore – 570023 · Daily 10:00 AM – 8:30 PM · Tuesday half day 10:00 AM – 1:30 PM · Monthly Amavasya holiday</p>
        </div>
      </div>
      {sold && similarAvailable.length > 0 && (
        <><h2>Similar Available Designs</h2><div className="grid">{similarAvailable.slice(0, 4).map(p => <ProductCard key={p.id} piece={p} />)}</div></>
      )}
      {related.length > 0 && (
        <><h2>You May Also Like</h2><div className="grid">{related.map(p => <ProductCard key={p.id} piece={p} />)}</div></>
      )}
    </section>
  );
}
