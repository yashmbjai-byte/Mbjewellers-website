import Link from "next/link";
import ProductCard from "./ProductCard";
import BackButton from "./BackButton";
import type { PublicPiece } from "@/lib/types";
export interface BrowserParams { q?: string; available?: string; sort?: string; page?: string }
export function filterPieces(pieces: PublicPiece[], sp: BrowserParams) {
  let list = [...pieces];
  if (sp.q) { const q = sp.q.toLowerCase(); list = list.filter(p => p.name.toLowerCase().includes(q) || p.code.toLowerCase().includes(q)); }
  if (sp.available === "1") list = list.filter(p => p.status === "available");
  if (sp.sort === "weight-asc") list.sort((a, b) => a.netWeight - b.netWeight);
  else if (sp.sort === "weight-desc") list.sort((a, b) => b.netWeight - a.netWeight);
  else list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return list;
}
const PAGE = 12;
export default function CategoryBrowser({ title, basePath, pieces, sp }: { title: string; basePath: string; pieces: PublicPiece[]; sp: BrowserParams }) {
  const all = filterPieces(pieces, sp);
  const page = Math.max(1, parseInt(sp.page || "1", 10) || 1);
  const shown = all.slice(0, page * PAGE);
  const qs = (extra: Record<string, string>) => {
    const u = new URLSearchParams(); if (sp.q) u.set("q", sp.q); if (sp.available) u.set("available", sp.available);
    if (sp.sort) u.set("sort", sp.sort); Object.entries(extra).forEach(([k, v]) => u.set(k, v));
    return `${basePath}?${u.toString()}`;
  };
  return (
    <section className="section">
      <BackButton />
      <h2>{title}</h2>
      <p className="sub">{all.length} design{all.length === 1 ? "" : "s"}</p>
      <form className="toolbar" method="get" action={basePath}>
        <input type="search" name="q" placeholder="Search name or code" defaultValue={sp.q || ""} />
        <label><input type="checkbox" name="available" value="1" defaultChecked={sp.available === "1"} /> Available only</label>
        <select name="sort" defaultValue={sp.sort || "newest"}>
          <option value="newest">Newest first</option>
          <option value="weight-asc">Weight: low to high</option>
          <option value="weight-desc">Weight: high to low</option>
        </select>
        <button className="btn gold" type="submit">Apply</button>
      </form>
      {shown.length === 0 ? <p style={{ textAlign: "center", marginTop: "2rem" }}>No designs found. Please enquire on WhatsApp — new designs are added regularly.</p>
        : <div className="grid">{shown.map(p => <ProductCard key={p.id} piece={p} />)}</div>}
      {all.length > shown.length && (
        <p style={{ textAlign: "center", marginTop: "2rem" }}>
          <Link className="btn" href={qs({ page: String(page + 1) })}>Load More Designs</Link>
        </p>
      )}
    </section>
  );
}
