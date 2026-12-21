import AdminShell, { adminContext } from "@/components/AdminShell";
import { OrdersManager } from "@/components/admin-client";
export default async function Orders() {
  const { staff, data } = await adminContext();
  return <AdminShell demo={data.demo} actor={staff.actor}><OrdersManager orders={data.orders} /></AdminShell>;
}
