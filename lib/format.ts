import type { PublicPiece } from "./types";
export const WHATSAPP_NUMBER = "919448739514";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://mbjewellersmysore.com";
export const fmtWeight = (n: number) => `${n.toFixed(3).replace(/0+$/, "").replace(/\.$/, ".0")} g`;
/** Weight rule: Gross + Net only when gross was specifically added, else single Weight. */
export function weightLines(p: Pick<PublicPiece, "grossWeight" | "lessWeight" | "netWeight">): { label: string; value: string }[] {
  if (p.grossWeight != null) {
    const lines = [{ label: "Gross Weight", value: fmtWeight(p.grossWeight) }];
    if (p.lessWeight != null) lines.push({ label: "Less", value: fmtWeight(p.lessWeight) });
    lines.push({ label: "Net Weight", value: fmtWeight(p.netWeight) });
    return lines;
  }
  return [{ label: "Weight", value: fmtWeight(p.netWeight) }];
}
export const weightSummary = (p: PublicPiece) => weightLines(p).map(l => `${l.label} ${l.value}`).join(", ");
export const productUrl = (code: string) => `${SITE_URL}/piece/${encodeURIComponent(code)}`;
export function whatsappEnquiry(p: PublicPiece, madeOnOrder = false): string {
  const lines = [
    "Hello M.B.Jewellers, I am interested in this piece.",
    `${p.name} — Code ${p.code}`,
    weightSummary(p),
    productUrl(p.code),
  ];
  if (madeOnOrder) lines.push("This design is sold. Can it be made on order? Please share details.");
  else lines.push("Please share the price and details.");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
export const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
