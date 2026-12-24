"use client";
import { useEffect, useState } from "react";
import { track } from "@/lib/analytics-client";
export const WISHLIST_KEY = "mb-wishlist";
export function readWishlist(): string[] { try { return JSON.parse(localStorage.getItem(WISHLIST_KEY) || "[]"); } catch { return []; } }
export default function WishlistButton({ code }: { code: string }) {
  const [on, setOn] = useState(false);
  useEffect(() => { setOn(readWishlist().includes(code)); }, [code]);
  const toggle = () => {
    const list = readWishlist();
    const next = list.includes(code) ? list.filter(c => c !== code) : [...list, code];
    localStorage.setItem(WISHLIST_KEY, JSON.stringify(next)); setOn(next.includes(code)); track(next.includes(code) ? "wishlist_add" : "wishlist_remove", { pieceCode: code });
  };
  return <button className={`wish-btn ${on ? "on" : ""}`} aria-label={on ? "Remove from wishlist" : "Add to wishlist"} onClick={toggle}>{on ? "♥" : "♡"}</button>;
}
