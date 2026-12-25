import "server-only";
import { cookies } from "next/headers";
import { unstable_cache } from "next/cache";
import type { AdminData, AdminPiece, Catalogue, PublicPiece } from "./types";
import { seedAdminData } from "./seed";
import { anonClient, serviceClient, supabaseConfigured } from "./supabase";

// ---- Demo store (local testing only, no Supabase env vars) ----
const g = globalThis as unknown as { __mbDemo?: AdminData };
export function demoStore(): AdminData { if (!g.__mbDemo) g.__mbDemo = seedAdminData(); return g.__mbDemo; }
export const isDemo = () => !supabaseConfigured();

const toPublic = (p: AdminPiece): PublicPiece => {
  const { partyName: _a, stoneCharges: _b, deletedAt: _c, ...pub } = p; void _a; void _b; void _c; return pub;
};

/* eslint-disable @typescript-eslint/no-explicit-any */
function mapPiece(r: any, media: any[]): PublicPiece {
  return { id: r.id, code: r.code, name: r.name, categoryId: r.category_id, status: r.status, purity: r.purity,
    grossWeight: r.gross_weight, lessWeight: r.less_weight, netWeight: Number(r.net_weight), featured: r.featured, details: r.details ?? null,
    media: media.filter(m => m.piece_id === r.id).map(m => ({ id: m.id, url: m.url, kind: m.kind, sortOrder: m.sort_order })),
    createdAt: r.created_at };
}
const mapGroup = (r: any) => ({ id: r.id, name: r.name, slug: r.slug, sortOrder: r.sort_order, visible: r.visible });
const mapCat = (r: any) => ({ id: r.id, name: r.name, slug: r.slug, styleGroupId: r.style_group_id, coverImage: r.cover_image, sortOrder: r.sort_order, visible: r.visible });

async function fetchCatalogue(): Promise<Catalogue> {
  if (isDemo()) {
    const d = demoStore();
    return { styleGroups: d.styleGroups.filter(x => x.visible), categories: d.categories.filter(x => x.visible),
      pieces: d.pieces.filter(p => !p.deletedAt && (p.status === "available" || p.status === "sold")).map(toPublic) };
  }
  const sb = anonClient();
  const [groups, cats, pieces, media] = await Promise.all([
    sb.from("style_groups").select("*").eq("visible", true).order("sort_order"),
    sb.from("categories").select("*").eq("visible", true).order("sort_order"),
    sb.from("public_pieces").select("*").order("created_at", { ascending: false }),
    sb.from("piece_media").select("*").order("sort_order"),
  ]);
  if (pieces.error) throw new Error(pieces.error.message);
  return { styleGroups: (groups.data ?? []).map(mapGroup), categories: (cats.data ?? []).map(mapCat),
    pieces: (pieces.data ?? []).map(r => mapPiece(r, media.data ?? [])) };
}

export async function getAdminData(): Promise<AdminData> {
  if (isDemo()) return demoStore();
  const sb = serviceClient();
  const [groups, cats, pieces, media, orders, activity] = await Promise.all([
    sb.from("style_groups").select("*").order("sort_order"),
    sb.from("categories").select("*").order("sort_order"),
    sb.from("pieces").select("*").order("created_at", { ascending: false }),
    sb.from("piece_media").select("*").order("sort_order"),
    sb.from("orders").select("*").order("created_at", { ascending: false }),
    sb.from("activity_log").select("*").order("created_at", { ascending: false }).limit(200),
  ]);
  return { demo: false, styleGroups: (groups.data ?? []).map(mapGroup), categories: (cats.data ?? []).map(mapCat),
    pieces: (pieces.data ?? []).map(r => ({ ...mapPiece(r, media.data ?? []), partyName: r.party_name, stoneCharges: r.stone_charges, deletedAt: r.deleted_at })),
    orders: (orders.data ?? []).map(r => ({ id: r.id, customerName: r.customer_name, phone: r.phone, address: r.address, pincode: r.pincode, pieceCode: r.piece_code, amountPaid: r.amount_paid, paymentReference: r.payment_reference ?? "", trackingId: r.tracking_id ?? "", stage: r.stage, createdAt: r.created_at })),
    activity: (activity.data ?? []).map(r => ({ id: r.id, actor: r.actor, action: r.action, detail: r.detail, createdAt: r.created_at })) };
}

/** Returns staff identity, or null. In demo mode returns a labelled demo actor. */
export async function requireStaff(): Promise<{ actor: string; role: string } | null> {
  if (isDemo()) return { actor: "demo-owner", role: "owner" };
  const token = (await cookies()).get("sb-access-token")?.value;
  if (!token) return null;
  const sb = serviceClient();
  const { data, error } = await sb.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: profile } = await sb.from("profiles").select("role, active").eq("id", data.user.id).single();
  if (!profile?.active || !["owner", "staff"].includes(profile.role)) return null;
  return { actor: data.user.email ?? data.user.id, role: profile.role };
}

export async function logActivity(actor: string, action: string, detail: string) {
  const entry = { id: crypto.randomUUID(), actor, action, detail, createdAt: new Date().toISOString() };
  if (isDemo()) { demoStore().activity.unshift(entry); return; }
  await serviceClient().from("activity_log").insert({ actor, action, detail });
}

const cachedCatalogue = unstable_cache(fetchCatalogue, ["mb-catalogue"], { revalidate: 30 });
export async function getCatalogue(): Promise<Catalogue> {
  return isDemo() ? fetchCatalogue() : cachedCatalogue();
}
