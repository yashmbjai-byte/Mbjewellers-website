import { notFound } from "next/navigation";
import AdminShell, { adminContext } from "@/components/AdminShell";
import BackButton from "@/components/BackButton";
import Gallery from "@/components/Gallery";
import { PieceForm, StatusButtons } from "@/components/admin-client";
import { productUrl, weightLines } from "@/lib/format";
export default async function AdminPiecePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const { staff, data } = await adminContext();
  const piece = data.pieces.find(p => p.code.toLowerCase() === decodeURIComponent(code).toLowerCase());
  if (!piece) notFound();
  const cat = data.categories.find(c => c.id === piece.categoryId);
  const group = data.styleGroups.find(g => g.id === cat?.styleGroupId);
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <BackButton fallback={cat ? `/admin/category/${cat.slug}` : "/admin"} />
      <div className="piece-layout">
        <Gallery media={piece.media} name={piece.name} />
        <div>
          <h3 style={{ marginTop: 0 }}>{piece.name} — Admin Item Details</h3>
          <div className="spec"><span>Code</span><strong>{piece.code}</strong></div>
          <div className="spec"><span>Category / Style</span><strong>{cat?.name} / {group?.name}</strong></div>
          <div className="spec"><span>Purity</span><strong>{piece.purity}</strong></div>
          <div className="spec"><span>Gross / Less / Net</span><strong>{piece.grossWeight ?? "—"} / {piece.lessWeight ?? "—"} / {piece.netWeight} g</strong></div>
          <div className="spec"><span>Customer weight display</span><strong>{weightLines(piece).map(l => `${l.label} ${l.value}`).join(" · ")}</strong></div>
          <div className="spec"><span>Status</span><strong>{piece.deletedAt ? "In trash" : piece.status}</strong></div>
          <div className="spec"><span>Party name (private)</span><strong>{piece.partyName || "—"}</strong></div>
          <div className="spec"><span>Stone charges (private)</span><strong>{piece.stoneCharges ?? "—"}</strong></div>
          <p>Customer product link: <a href={productUrl(piece.code)}>{productUrl(piece.code)}</a></p>
          <StatusButtons piece={piece} />
        </div>
      </div>
      <h3>Edit Item</h3>
      <PieceForm piece={piece} categories={data.categories} />
    </AdminShell>
  );
}
