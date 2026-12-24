import Link from "next/link";
import Image from "next/image";
import type { PublicPiece } from "@/lib/types";
import { weightLines } from "@/lib/format";
import WishlistButton from "./WishlistButton";
import ShareButton from "./ShareButton";
import { weightSummary } from "@/lib/format";
export default function ProductCard({ piece }: { piece: PublicPiece }) {
  const img = piece.media.find(m => m.kind === "image");
  return (
    <article className="card">
      <Link href={`/piece/${encodeURIComponent(piece.code)}`} className="card-img">
        {img ? <Image src={img.url} alt={piece.name} width={600} height={600} sizes="(max-width:700px) 50vw, 320px" quality={70} /> :
          <span className="placeholder"><span className="ph-mb">MB</span><span>Photo coming soon</span></span>}
        {piece.status === "sold" && <span className="sold-badge">Sold</span>}
      </Link>
      <WishlistButton code={piece.code} /><ShareButton code={piece.code} name={piece.name} weight={weightSummary(piece)} compact />
      <h3><Link href={`/piece/${encodeURIComponent(piece.code)}`}>{piece.name}</Link></h3>
      <p className="card-weight">{weightLines(piece).map(l => `${l.label} ${l.value}`).join(" · ")}</p>
      <p className="card-code">Code {piece.code}</p>
      {piece.status === "sold" && <p className="sold-note">Look for similar design · Can be made on order</p>}
    </article>
  );
}
