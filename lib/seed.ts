import type { AdminData, AdminPiece, Category, StyleGroup } from "./types";
import { slugify } from "./format";
const G = (name: string, i: number): StyleGroup => ({ id: `g${i}`, name, slug: slugify(name), sortOrder: i, visible: true });
export const seedGroups: StyleGroup[] = ["Temple Jewellery","Nakshi Jewellery","Daily Use Lightweight","Bridal","Men's Jewellery","Ladies Jewellery"].map((n,i)=>G(n,i+1));
const catDefs: [string, number][] = [
  ["Haram & Long Necklace",1],["Short Necklace & Choker",6],["Pearl Necklace & Hara",6],["Stone Necklace",6],
  ["Bangles & Kada",6],["Earrings & Jhumka",3],["Rings",3],["Daily Use Chain",3],["Bracelets",3],
  ["Maang Tika",4],["Bridal Sets",4],["Daily-Wear Sets",3],["Men's & Groom Collection",5],["Antique Watch",5],
];
export const seedCategories: Category[] = catDefs.map(([name, g], i) => ({
  id: `c${i+1}`, name, slug: slugify(name), styleGroupId: `g${g}`, coverImage: null, sortOrder: i+1, visible: true,
}));
const catId = (slug: string) => seedCategories.find(c => c.slug === slug)!.id;
let seq = 0;
const P = (code: string, name: string, cat: string, net: number, img: string | null, extra: Partial<AdminPiece> = {}): AdminPiece => ({
  id: `p${++seq}`, code, name, categoryId: catId(cat), status: "available", purity: "91.6",
  grossWeight: null, lessWeight: null, netWeight: net, featured: seq <= 6,
  media: img ? [{ id: `m${seq}`, url: `/products/${img}`, kind: "image", sortOrder: 1 }] : [],
  createdAt: `2026-12-${String(10 + seq).padStart(2,"0")}T10:00:00.000Z`,
  partyName: null, stoneCharges: null, deletedAt: null, ...extra,
});
export const seedPieces: AdminPiece[] = [
  P("MB-1001","Hara","pearl-necklace-hara",21.430,"hara-21-430.jpg"),
  P("MB-1002","Necklace","short-necklace-choker",25.900,"necklace-25-900.jpg"),
  P("MB-1003","Necklace","short-necklace-choker",22.020,"necklace-22-020.jpg"),
  P("MB-1004","Stone Necklace","stone-necklace",22.850,"stone-necklace-22-850.jpg"),
  P("MB-1005","Stone Necklace","stone-necklace",16.980,"stone-necklace-16-980.jpg"),
  P("MB-1006","Bangles","bangles-kada",24.710,"bangles-24-710.jpg"),
  P("MB-1007","Bangles","bangles-kada",19.830,"bangles-19-830.jpg"),
  P("MB-1008","Antique Watch","antique-watch",12.72,"antique-watch-12-72.jpg"),
  P("MB-1009","Antique Watch","antique-watch",10.35,"antique-watch-10-35.jpg",{ status: "sold", featured: true }),
  // Sample POS tag piece. No catalogue photo supplied — placeholder shown, none invented.
  P("I26619","S T Hangings","earrings-jhumka",1.300,null,{ grossWeight: 2.080, lessWeight: 0.780, featured: false }),
];
export function seedAdminData(): AdminData {
  return structuredClone({ styleGroups: seedGroups, categories: seedCategories, pieces: seedPieces, orders: [], activity: [], demo: true });
}
