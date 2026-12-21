import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import AdminShell, { adminContext } from "@/components/AdminShell";
import BackButton from "@/components/BackButton";
import { BulkUpload, PieceForm } from "@/components/admin-client";
export default async function AdminCategory({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ add?: string; bulk?: string }> }) {
  const { slug } = await params; const sp = await searchParams;
  const { staff, data } = await adminContext();
  const cat = data.categories.find(c => c.slug === slug);
  if (!cat) notFound();
  const items = data.pieces.filter(p => p.categoryId === cat.id && !p.deletedAt);
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <BackButton fallback="/admin" />
      <h3>{cat.name}</h3>
      <p style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
        <Link className="btn gold" href={`/admin/category/${slug}?add=1`}>Add Item in this Category</Link>
        <Link className="btn" href={`/admin/category/${slug}?bulk=1`}>Bulk Upload in this Category</Link>
      </p>
      {sp.add && <><h4>Add Item — {cat.name}</h4><PieceForm categories={data.categories} presetCategoryId={cat.id} /></>}
      {sp.bulk && <BulkUpload categories={data.categories} presetCategoryId={cat.id} />}
      <div className="grid">
        {items.map(p => {
          const img = p.media.find(m => m.kind === "image");
          return (
            <article className="card" key={p.id}>
              <Link href={`/admin/piece/${encodeURIComponent(p.code)}`} className="card-img">
                {img ? <Image src={img.url} alt={p.name} width={400} height={400} /> : <span className="placeholder"><span className="ph-mb">MB</span></span>}
              </Link>
              <h3><Link href={`/admin/piece/${encodeURIComponent(p.code)}`}>{p.name}</Link></h3>
              <p className="card-code">{p.code} · {p.status} · {p.netWeight} g</p>
            </article>
          );
        })}
      </div>
      {items.length === 0 && <p>No items in this category yet.</p>}
    </AdminShell>
  );
}
