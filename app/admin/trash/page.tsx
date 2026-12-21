import Link from "next/link";
import AdminShell, { adminContext } from "@/components/AdminShell";
export default async function Trash() {
  const { staff, data } = await adminContext();
  const trashed = data.pieces.filter(p => p.deletedAt);
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <h3>Trash / Recovery</h3>
      {trashed.length === 0 ? <p>Trash is empty. Deleted pieces appear here and can be restored.</p>
        : <ul>{trashed.map(p => <li key={p.id}><Link href={`/admin/piece/${encodeURIComponent(p.code)}`}>{p.name} — {p.code}</Link> (deleted {p.deletedAt})</li>)}</ul>}
    </AdminShell>
  );
}
