import Link from "next/link";
import { getAdminData, requireStaff } from "@/lib/store";
import { redirect } from "next/navigation";
export async function adminContext() {
  const staff = await requireStaff();
  if (!staff) redirect("/admin/login");
  return { staff, data: await getAdminData() };
}
export default function AdminShell({ demo, actor, children }: { demo: boolean; actor: string; children: React.ReactNode }) {
  return (
    <div className="admin-wrap">
      <h2 style={{ color: "var(--maroon)" }}>M.B.Jewellers Admin</h2>
      {demo
        ? <p className="demo-banner"><strong>Demo mode</strong> — no Supabase configured. Seed data only; do not enter real party names, stone charges or customer details. Signed in as {actor}.</p>
        : <p>Signed in as {actor}.</p>}
      <nav className="admin-nav">
        <Link href="/admin">Dashboard</Link><Link href="/admin/analytics">Analytics</Link><Link href="/admin/tools">Admin Tools</Link>
        <Link href="/admin/orders">Orders</Link><Link href="/admin/trash">Trash</Link>
        <Link href="/admin/activity">Activity Log</Link><Link href="/">Customer Website</Link>
      </nav>
      {children}
    </div>
  );
}
