import AdminShell, { adminContext } from "@/components/AdminShell";
import { BulkByTags, BulkUpload, GroupCategoryManager, MarkSoldByTag, PieceForm } from "@/components/admin-client";
export default async function Tools() {
  const { staff, data } = await adminContext();
  return (
    <AdminShell demo={data.demo} actor={staff.actor}>
      <MarkSoldByTag pieces={data.pieces} />
      <hr /><BulkByTags pieces={data.pieces} />
      <hr /><h3>Add Item</h3><PieceForm categories={data.categories} />
      <hr /><BulkUpload categories={data.categories} />
      <hr /><GroupCategoryManager groups={data.styleGroups} categories={data.categories} />
    </AdminShell>
  );
}
