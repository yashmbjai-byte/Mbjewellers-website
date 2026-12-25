import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { demoStore, isDemo, logActivity, requireStaff } from "@/lib/store";
import { serviceClient } from "@/lib/supabase";
import { slugify } from "@/lib/format";
import type { AdminPiece, Order } from "@/lib/types";

const pieceSchema = z.object({
  id: z.string().optional(), code: z.string().trim().min(1).max(40), name: z.string().trim().min(1).max(120),
  categoryId: z.string().min(1), status: z.enum(["available","reserved","sold","hidden"]),
  purity: z.string().trim().min(1).max(10), grossWeight: z.number().positive().nullable(),
  lessWeight: z.number().nonnegative().nullable(), netWeight: z.number().positive(),
  featured: z.boolean(), media: z.array(z.object({ url: z.string().max(2000), kind: z.enum(["image","video"]) })).max(20),
  details: z.string().max(1000).nullable().optional(), partyName: z.string().max(120).nullable(), stoneCharges: z.number().nonnegative().nullable(),
});
const bodySchema = z.discriminatedUnion("action", [
  z.object({ action: z.literal("upsertPiece"), piece: pieceSchema }),
  z.object({ action: z.literal("setStatus"), codes: z.array(z.string()).min(1).max(2000), status: z.enum(["available","reserved","sold","hidden"]) }),
  z.object({ action: z.literal("deletePieces"), codes: z.array(z.string()).min(1).max(2000) }),
  z.object({ action: z.literal("restorePiece"), code: z.string() }),
  z.object({ action: z.literal("upsertGroup"), id: z.string().optional(), name: z.string().trim().min(1).max(80) }),
  z.object({ action: z.literal("deleteGroup"), id: z.string(), reassignTo: z.string() }),
  z.object({ action: z.literal("upsertCategory"), id: z.string().optional(), name: z.string().trim().min(1).max(80), styleGroupId: z.string(), coverImage: z.string().nullable().optional(), visible: z.boolean() }),
  z.object({ action: z.literal("deleteCategory"), id: z.string() }),
  z.object({ action: z.literal("upsertOrder"), order: z.object({
    id: z.string().optional(), customerName: z.string().trim().min(1).max(120), phone: z.string().trim().min(5).max(20),
    address: z.string().max(500), pincode: z.string().max(10), pieceCode: z.string().trim().min(1).max(40),
    amountPaid: z.number().nonnegative().nullable(), paymentReference: z.string().max(120), trackingId: z.string().max(120),
    stage: z.enum(["enquiry","price_confirmed","prepaid","reserved_paid","bvc_booked","delivered","sold"]) }) }),
]);

export async function POST(req: NextRequest) {
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const parsed = bodySchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Invalid input", details: parsed.error.flatten() }, { status: 400 });
  const b = parsed.data;
  try {
    if (isDemo()) await demoAction(b);
    else await supabaseAction(b);
    await logActivity(staff.actor, b.action, JSON.stringify(b).slice(0, 300));
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Failed" }, { status: 400 });
  }
}

type Body = z.infer<typeof bodySchema>;
async function demoAction(b: Body) {
  const d = demoStore();
  switch (b.action) {
    case "upsertPiece": {
      const dup = d.pieces.find(p => p.code.toLowerCase() === b.piece.code.toLowerCase() && p.id !== b.piece.id && !p.deletedAt);
      if (dup) throw new Error(`Code ${b.piece.code} already exists`);
      const media = b.piece.media.map((m, i) => ({ id: crypto.randomUUID(), url: m.url, kind: m.kind, sortOrder: i + 1 }));
      if (b.piece.id) {
        const i = d.pieces.findIndex(p => p.id === b.piece.id);
        if (i < 0) throw new Error("Piece not found");
        d.pieces[i] = { ...d.pieces[i], ...b.piece, id: b.piece.id, media };
      } else {
        const piece: AdminPiece = { ...b.piece, id: crypto.randomUUID(), media, createdAt: new Date().toISOString(), deletedAt: null };
        d.pieces.unshift(piece);
      } break;
    }
    case "setStatus": d.pieces.forEach(p => { if (b.codes.some(c => c.toLowerCase() === p.code.toLowerCase())) p.status = b.status; }); break;
    case "deletePieces": d.pieces.forEach(p => { if (b.codes.some(c => c.toLowerCase() === p.code.toLowerCase())) p.deletedAt = new Date().toISOString(); }); break;
    case "restorePiece": d.pieces.forEach(p => { if (p.code.toLowerCase() === b.code.toLowerCase()) p.deletedAt = null; }); break;
    case "upsertGroup": {
      if (b.id) { const g = d.styleGroups.find(x => x.id === b.id); if (g) { g.name = b.name; g.slug = slugify(b.name); } }
      else d.styleGroups.push({ id: crypto.randomUUID(), name: b.name, slug: slugify(b.name), sortOrder: d.styleGroups.length + 1, visible: true });
      break;
    }
    case "deleteGroup":
      d.categories.forEach(c => { if (c.styleGroupId === b.id) c.styleGroupId = b.reassignTo; });
      d.styleGroups = d.styleGroups.filter(g => g.id !== b.id); break;
    case "upsertCategory": {
      if (b.id) { const c = d.categories.find(x => x.id === b.id); if (c) Object.assign(c, { name: b.name, slug: slugify(b.name), styleGroupId: b.styleGroupId, coverImage: b.coverImage ?? null, visible: b.visible }); }
      else d.categories.push({ id: crypto.randomUUID(), name: b.name, slug: slugify(b.name), styleGroupId: b.styleGroupId, coverImage: b.coverImage ?? null, sortOrder: d.categories.length + 1, visible: b.visible });
      break;
    }
    case "deleteCategory":
      if (d.pieces.some(p => p.categoryId === b.id && !p.deletedAt)) throw new Error("Category has pieces — move or delete them first");
      d.categories = d.categories.filter(c => c.id !== b.id); break;
    case "upsertOrder": {
      if (b.order.id) { const i = d.orders.findIndex(o => o.id === b.order.id); if (i >= 0) d.orders[i] = { ...d.orders[i], ...b.order, id: b.order.id }; }
      else { const o: Order = { ...b.order, id: crypto.randomUUID(), createdAt: new Date().toISOString() }; d.orders.unshift(o); }
      // Keep piece status in step with the order flow.
      const piece = d.pieces.find(p => p.code.toLowerCase() === b.order.pieceCode.toLowerCase());
      if (piece) {
        if (b.order.stage === "reserved_paid" || b.order.stage === "bvc_booked") piece.status = "reserved";
        if (b.order.stage === "sold") piece.status = "sold";
      }
      break;
    }
  }
}

async function supabaseAction(b: Body) {
  const sb = serviceClient();
  const must = (r: { error: { message: string } | null }) => { if (r.error) throw new Error(r.error.message); };
  switch (b.action) {
    case "upsertPiece": {
      const row = { code: b.piece.code, name: b.piece.name, category_id: b.piece.categoryId, status: b.piece.status,
        purity: b.piece.purity, gross_weight: b.piece.grossWeight, less_weight: b.piece.lessWeight, net_weight: b.piece.netWeight,
        featured: b.piece.featured, details: b.piece.details ?? null, party_name: b.piece.partyName, stone_charges: b.piece.stoneCharges, deleted_at: null };
      const res = b.piece.id
        ? await sb.from("pieces").update(row).eq("id", b.piece.id).select("id").single()
        : await sb.from("pieces").insert(row).select("id").single();
      must(res);
      const pieceId = (res.data as { id: string }).id;
      must(await sb.from("piece_media").delete().eq("piece_id", pieceId));
      if (b.piece.media.length) must(await sb.from("piece_media").insert(b.piece.media.map((m, i) => ({ piece_id: pieceId, url: m.url, kind: m.kind, sort_order: i + 1 }))));
      break;
    }
    case "setStatus": must(await sb.from("pieces").update({ status: b.status }).in("code", b.codes)); break;
    case "deletePieces": must(await sb.from("pieces").update({ deleted_at: new Date().toISOString() }).in("code", b.codes)); break;
    case "restorePiece": must(await sb.from("pieces").update({ deleted_at: null }).eq("code", b.code)); break;
    case "upsertGroup":
      must(b.id ? await sb.from("style_groups").update({ name: b.name, slug: slugify(b.name) }).eq("id", b.id)
        : await sb.from("style_groups").insert({ name: b.name, slug: slugify(b.name) })); break;
    case "deleteGroup":
      must(await sb.from("categories").update({ style_group_id: b.reassignTo }).eq("style_group_id", b.id));
      must(await sb.from("style_groups").delete().eq("id", b.id)); break;
    case "upsertCategory": {
      const row = { name: b.name, slug: slugify(b.name), style_group_id: b.styleGroupId, cover_image: b.coverImage ?? null, visible: b.visible };
      must(b.id ? await sb.from("categories").update(row).eq("id", b.id) : await sb.from("categories").insert(row)); break;
    }
    case "deleteCategory": must(await sb.from("categories").delete().eq("id", b.id)); break;
    case "upsertOrder": {
      const row = { customer_name: b.order.customerName, phone: b.order.phone, address: b.order.address, pincode: b.order.pincode,
        piece_code: b.order.pieceCode, amount_paid: b.order.amountPaid, payment_reference: b.order.paymentReference,
        tracking_id: b.order.trackingId, stage: b.order.stage };
      must(b.order.id ? await sb.from("orders").update(row).eq("id", b.order.id) : await sb.from("orders").insert(row));
      if (b.order.stage === "reserved_paid" || b.order.stage === "bvc_booked")
        must(await sb.from("pieces").update({ status: "reserved" }).eq("code", b.order.pieceCode));
      if (b.order.stage === "sold") must(await sb.from("pieces").update({ status: "sold" }).eq("code", b.order.pieceCode));
      break;
    }
  }
}
