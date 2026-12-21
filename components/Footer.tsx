import Link from "next/link";
import Logo from "./Logo";
export default function Footer() {
  return (
    <footer className="site-footer">
      <Logo light />
      <p className="footer-tag">A Golden Promise for Lifetime</p>
      <p>32, Vivekananda Circle, Kuvempunagar, Mysore – 570023, Karnataka</p>
      <p>Daily 10:00 AM – 8:30 PM · Tuesday half day 10:00 AM – 1:30 PM · Monthly Amavasya holiday</p>
      <p>Call / WhatsApp: <a href="https://wa.me/919448739514">9448739514</a></p>
      <p>Pan-India prepaid orders · Safe and Secure Delivery through our trusted logistics partner. Shipping charges are confirmed on WhatsApp before payment.</p>
      <nav><Link href="/about">About</Link> · <Link href="/visit">Visit Shop</Link> · <a href="https://maps.google.com/?q=12.276685,76.623466" target="_blank" rel="noreferrer">Google Maps</a> · <a href="https://www.instagram.com/m.b.jewellers_mysore" target="_blank" rel="noreferrer">Instagram</a></nav>
    </footer>
  );
}
