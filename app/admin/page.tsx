import Link from "next/link";
import Image from "next/image";
import AdminShell, { adminContext } from "@/components/AdminShell";
import { AdminSearch } from "@/components/admin-client";
export default async function AdminHome({ searchParams }: { searchParams: Promise<{ status?: string; sort?: string }> }) {
  const { staff, data } = await adminContext();
  const sp = await searchParams;
  const live = data.pieces.filter(p => !p.deletedAt);
  const shown = live.filter(p => !sp.status || p.status === sp.status)
    .sort((a, b) => sp.sort === "weight" ? a.netWeight - b.netWeight : b.createdAt.localeCompare(a.createdAt));
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <AdminSearch groups={data.styleGroups} categories={data.categories} pieces={data.pieces} />
      <p>{live.filter(p => p.status === "available").length} available · {live.filter(p => p.status === "sold").length} sold · {live.filter(p => p.status === "reserved").length} reserved · {live.length} total</p>
      {data.styleGroups.map(g => (
        <section key={g.id} id={`group-${g.slug}`}>
          <h3>{g.name}</h3>
          <div className="cat-grid">
            {data.categories.filter(c => c.styleGroupId === g.id).map(c => (
              <Link key={c.id} href={`/admin/category/${c.slug}`} className="cat-tile">{c.name}
                <small>{live.filter(p => p.categoryId === c.id).length} items</small></Link>
            ))}
          </div>
        </section>
      ))}
      <h3>All Items</h3>
      <form className="toolbar" method="get">
        <select name="status" defaultValue={sp.status || ""}>
          <option value="">All statuses</option>
          {["available","reserved","sold","hidden"].map(s => <option key={s} value={s}>{s}</option>)}
        </select>
        <select name="sort" defaultValue={sp.sort || "newest"}>
          <option value="newest">Newest</option><option value="weight">Weight low–high</option>
        </select>
        <button className="btn gold" type="submit">Apply</button>
      </form>
      <div className="grid">
        {shown.map(p => {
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
    </AdminShell>
  );
}
