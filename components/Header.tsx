"use client";
import Link from "next/link";
import { useState } from "react";
import Logo from "./Logo";
import type { Category, StyleGroup } from "@/lib/types";
export default function Header({ groups, categories, counts = {}, total = 0 }: {
  groups: StyleGroup[]; categories: Category[]; counts?: Record<string, number>; total?: number;
}) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const groupCount = (g: StyleGroup) =>
    categories.filter(c => c.styleGroupId === g.id).reduce((s, c) => s + (counts[c.id] || 0), 0);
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
      {open && <div className="drawer-backdrop" onClick={close} />}
      <aside className={`drawer drawer-old ${open ? "open" : ""}`} aria-hidden={!open}>
        <div className="drawer-head">
          <button className="drawer-close-old" aria-label="Close menu" onClick={close}>✕</button>
          <div className="drawer-brand">
            <svg viewBox="0 0 100 46" className="drawer-lotus" aria-hidden="true">
              <g fill="none" stroke="#e8c877" strokeWidth="2.4" strokeLinecap="round">
                <path d="M50 6 C56 16 56 28 50 38 C44 28 44 16 50 6Z" fill="#e8c877" fillOpacity=".25"/>
                <path d="M30 14 C40 18 46 27 48 38 C37 36 30 27 30 14Z" fill="#e8c877" fillOpacity=".18"/>
                <path d="M70 14 C60 18 54 27 52 38 C63 36 70 27 70 14Z" fill="#e8c877" fillOpacity=".18"/>
                <path d="M14 26 C26 26 38 32 46 40 C33 42 20 37 14 26Z"/>
                <path d="M86 26 C74 26 62 32 54 40 C67 42 80 37 86 26Z"/>
              </g>
            </svg>
            <div>
              <div className="drawer-mb">M B</div>
              <div className="drawer-name">M . B . J E W E L L E R S</div>
            </div>
          </div>
          <p className="drawer-info">916 hallmark gold · Kuvempunagar, Mysore</p>
          <p className="drawer-info">Temple · Nakshi · Daily lightweight · Bridal · Men&apos;s · Ladies</p>
          <p className="drawer-tag-old">A Golden Promise for Lifetime</p>
        </div>
        <div className="drawer-body">
          <p className="drawer-section">MENU</p>
          <Link href="/" onClick={close} className="drawer-row"><span>Home</span><span className="drawer-arrow">›</span></Link>
          <Link href="/search" onClick={close} className="drawer-row"><span>All Designs</span><span className="drawer-count">{total} designs ›</span></Link>
          <Link href="/about" onClick={close} className="drawer-row"><span>About M.B.Jewellers</span><span className="drawer-arrow">›</span></Link>
          <Link href="/visit" onClick={close} className="drawer-row"><span>Visit Shop</span><span className="drawer-arrow">›</span></Link>

          <p className="drawer-section">SHOP BY CATEGORY</p>
          {groups.map(g => (
            <div key={g.id}>
              <Link href={`/style/${g.slug}`} onClick={close} className="drawer-row drawer-row-style">
                <span>{g.name}</span><span className="drawer-count">{groupCount(g)} designs ›</span>
              </Link>
              {categories.filter(c => c.styleGroupId === g.id).map(c => (
                <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="drawer-row drawer-row-cat">
                  <span>{c.name}</span><span className="drawer-count">{counts[c.id] || 0} ›</span>
                </Link>
              ))}
            </div>
          ))}

          {groups.length === 0 && categories.map(c => (
            <Link key={c.id} href={`/category/${c.slug}`} onClick={close} className="drawer-row drawer-row-style">
              <span>{c.name}</span><span className="drawer-count">{counts[c.id] || 0} designs ›</span>
            </Link>
          ))}
          <p className="drawer-section">CONNECT</p>
          <a href="https://wa.me/919448739514" target="_blank" rel="noreferrer" className="drawer-row"><span>WhatsApp — 9448739514</span><span className="drawer-arrow">›</span></a>
          <a href="tel:+919448739514" className="drawer-row"><span>Call the Shop</span><span className="drawer-arrow">›</span></a>
          <a href="https://www.instagram.com/m.b.jewellers_mysore" target="_blank" rel="noreferrer" className="drawer-row"><span>Instagram @m.b.jewellers_mysore</span><span className="drawer-arrow">›</span></a>
          <a href="https://www.instagram.com/m.b.jewellers_" target="_blank" rel="noreferrer" className="drawer-row"><span>Instagram @m.b.jewellers_</span><span className="drawer-arrow">›</span></a>
          <a href="https://wa.me/919448739514" target="_blank" rel="noreferrer" className="drawer-wa-btn">WHATSAPP US</a>
        </div>
      </aside>
    </header>
  );
}
