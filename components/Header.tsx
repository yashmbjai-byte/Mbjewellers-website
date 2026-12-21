"use client";
import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";
import type { Category, StyleGroup } from "@/lib/types";
export default function Header({ groups, categories }: { groups: StyleGroup[]; categories: Category[] }) {
  const [open, setOpen] = useState(false);
  return (
    <header className="site-header">
      <button className="menu-btn" aria-label="Open menu" onClick={() => setOpen(true)}>
        <span /><span /><span />
      </button>
      <Link href="/" className="brand"><Logo /></Link>
      <nav className="header-actions">
        <Link href="/search" aria-label="Search">⌕</Link>
        <Link href="/wishlist" aria-label="Wishlist">♡</Link>
        <a href="https://wa.me/919448739514" target="_blank" rel="noreferrer" className="wa-pill">WhatsApp</a>
      </nav>
      {open && <div className="drawer-backdrop" onClick={() => setOpen(false)} />}
      <aside className={`drawer ${open ? "open" : ""}`} aria-hidden={!open}>
        <button className="drawer-close" aria-label="Close menu" onClick={() => setOpen(false)}>✕</button>
        <Logo />
        <p className="drawer-tag">A Golden Promise for Lifetime</p>
        {groups.map(g => (
          <div key={g.id} className="drawer-group">
            <Link href={`/style/${g.slug}`} onClick={() => setOpen(false)} className="drawer-style">{g.name}</Link>
            {categories.filter(c => c.styleGroupId === g.id).map(c => (
              <Link key={c.id} href={`/category/${c.slug}`} onClick={() => setOpen(false)} className="drawer-cat">{c.name}</Link>
            ))}
          </div>
        ))}
        <div className="drawer-group">
          <Link href="/about" onClick={() => setOpen(false)} className="drawer-style">About Us</Link>
          <Link href="/visit" onClick={() => setOpen(false)} className="drawer-style">Visit Shop</Link>
          <a href="https://www.instagram.com/m.b.jewellers_mysore" target="_blank" rel="noreferrer" className="drawer-cat">Instagram</a>
          <a href="https://wa.me/919448739514" target="_blank" rel="noreferrer" className="drawer-cat">WhatsApp: 9448739514</a>
        </div>
      </aside>
    </header>
  );
}
