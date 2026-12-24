import Link from "next/link";
import Logo from "@/components/Logo";
import ProductCard from "@/components/ProductCard";
import HeroCarousel from "@/components/HeroCarousel";
import { getCatalogue } from "@/lib/store";
export default async function Home() {
  const { styleGroups, categories, pieces } = await getCatalogue();
  const featured = pieces.filter(p => p.featured);
  const heroSlides = categories.flatMap(c => {
    const piece = pieces.find(x => x.categoryId === c.id && x.status === "available" && x.media.some(m => m.kind === "image"))
      || pieces.find(x => x.categoryId === c.id && x.media.some(m => m.kind === "image"));
    const img = piece?.media.find(m => m.kind === "image");
    return img ? [{ url: img.url, label: c.name, href: `/category/${c.slug}` }] : [];
  });
  const countIn = (catId: string) => pieces.filter(p => p.categoryId === catId).length;
  return (
    <>
      <section className="hero">
        <Logo light />
        <h1>M.B.Jewellers</h1>
        <p className="tagline">A Golden Promise for Lifetime</p>
        <p>916 hallmark gold · Temple, Nakshi, Daily-Use Lightweight, Bridal, Men&apos;s &amp; Ladies Jewellery</p>
        <HeroCarousel slides={heroSlides} />
        <div className="chips">
          {styleGroups.length ? styleGroups.map(g => <Link key={g.id} href={`/style/${g.slug}`}>{g.name}</Link>) : categories.map(c => <Link key={c.id} href={`/category/${c.slug}`}>{c.name}</Link>)}
        </div>
      </section>


      <section className="section">
        <h2>Shop by Category</h2>
        <p className="sub">Every category opens its own designs page.</p>
        <div className="ornament" aria-hidden="true"><span>◆</span></div>
        <div className="style-cards">
          {categories.map(c => {
            const piece = pieces.find(x => x.categoryId === c.id && x.media.some(m => m.kind === "image"));
            const img = piece?.media.find(m => m.kind === "image");
            const n = countIn(c.id);
            return (
              <Link key={c.id} href={`/category/${c.slug}`} className="style-card"
                style={img ? { backgroundImage: `linear-gradient(180deg,rgba(44,8,18,.12),rgba(44,8,18,.82)),url(${img.url})` } : undefined}>
                <span className="style-card-name">{c.name}</span>
                <span className="style-card-view">VIEW {n} DESIGN{n === 1 ? "" : "S"} ›</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="section">
        <h2>Featured Designs</h2>
        <p className="sub">Tap a design to see details and enquire on WhatsApp.</p>
        <div className="grid">{featured.slice(0,12).map(p => <ProductCard key={p.id} piece={p} />)}</div>
        <p style={{textAlign:"center",marginTop:"1.6rem"}}><Link className="btn gold" href="/search">View All Designs</Link></p>
      </section>

      <section className="section">
        <h2>Why M.B.Jewellers</h2>
        <div className="why">
          <div><h3>A Golden Promise for Lifetime</h3><p>916 hallmark gold jewellery for every occasion — daily wear to bridal.</p></div>
          <div><h3>Safe and Secure Delivery</h3><p>Pan-India prepaid orders, delivered through our trusted logistics partner. Shipping charges are confirmed on WhatsApp before payment.</p></div>
          <div><h3>Enquire on WhatsApp</h3><p>See a design you like? Message us on 9448739514 and we will share price and details.</p></div>
          <div><h3>Visit Our Shop</h3><p>32, Vivekananda Circle, Kuvempunagar, Mysore – 570023. Daily 10:00 AM – 8:30 PM.</p></div>
        </div>
      </section>

      <section className="section">
        <h2>How to Enquire &amp; Order</h2>
        <div className="why">
          <div><h3>1. Choose a design</h3><p>Browse categories or search by name or code.</p></div>
          <div><h3>2. WhatsApp us</h3><p>Tap the enquiry button — the design details reach us directly.</p></div>
          <div><h3>3. Confirm &amp; pay</h3><p>We confirm price and availability on WhatsApp; prepaid orders are then packed with care.</p></div>
          <div><h3>4. Safe delivery</h3><p>Safe and Secure Delivery across India through our trusted logistics partner.</p></div>
        </div>
      </section>
    </>
  );
}
