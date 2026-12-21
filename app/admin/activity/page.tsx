import AdminShell, { adminContext } from "@/components/AdminShell";
export default async function Activity() {
  const { staff, data } = await adminContext();
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <h3>Activity Log</h3>
      {data.activity.length === 0 ? <p>No admin activity recorded yet.</p>
        : <table><thead><tr><th>When</th><th>Who</th><th>Action</th><th>Detail</th></tr></thead>
          <tbody>{data.activity.map(a => <tr key={a.id}><td>{a.createdAt}</td><td>{a.actor}</td><td>{a.action}</td><td>{a.detail}</td></tr>)}</tbody></table>}
    </AdminShell>
  );
}
