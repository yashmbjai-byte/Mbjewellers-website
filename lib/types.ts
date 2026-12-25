export type PieceStatus = "available" | "reserved" | "sold" | "hidden";
export interface StyleGroup { id: string; name: string; slug: string; sortOrder: number; visible: boolean }
export interface Category { id: string; name: string; slug: string; styleGroupId: string; coverImage?: string | null; sortOrder: number; visible: boolean }
export interface Media { id: string; url: string; kind: "image" | "video"; sortOrder: number }
/** Fields safe to send to customers. Private fields are NOT part of this type. */
export interface PublicPiece {
  id: string; code: string; name: string; categoryId: string; status: PieceStatus;
  purity: string; grossWeight: number | null; lessWeight: number | null; netWeight: number;
  featured: boolean; details?: string | null; media: Media[]; createdAt: string;
}
/** Admin-only record. partyName / stoneCharges must never reach customer pages or APIs. */
export interface AdminPiece extends PublicPiece {
  partyName: string | null; stoneCharges: number | null; deletedAt: string | null;
}
export type OrderStage = "enquiry" | "price_confirmed" | "prepaid" | "reserved_paid" | "bvc_booked" | "delivered" | "sold";
export interface Order { id: string; customerName: string; phone: string; address: string; pincode: string; pieceCode: string; amountPaid: number | null; paymentReference: string; trackingId: string; stage: OrderStage; createdAt: string }
export interface ActivityEntry { id: string; actor: string; action: string; detail: string; createdAt: string }
export interface Catalogue { styleGroups: StyleGroup[]; categories: Category[]; pieces: PublicPiece[] }
export interface AdminData { styleGroups: StyleGroup[]; categories: Category[]; pieces: AdminPiece[]; orders: Order[]; activity: ActivityEntry[]; demo: boolean }
