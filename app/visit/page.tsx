import BackButton from "@/components/BackButton";
export default function Visit() {
  return <section className="section"><BackButton /><h2>Visit Shop</h2>
    <div className="why" style={{ maxWidth: 820, margin: "1.4rem auto" }}>
      <div><h3>Address</h3><p>32, Vivekananda Circle, Kuvempunagar,<br />Mysore – 570023, Karnataka</p><p><a className="btn gold" href="https://maps.google.com/?q=12.276685,76.623466" target="_blank" rel="noreferrer">Open in Google Maps</a></p></div>
      <div><h3>Timings</h3><p>Daily: 10:00 AM – 8:30 PM<br />Tuesday half day: 10:00 AM – 1:30 PM<br />Monthly Amavasya holiday</p></div>
      <div><h3>Contact</h3><p>Call / WhatsApp: <a href="https://wa.me/919448739514">9448739514</a><br />
        Instagram: <a href="https://www.instagram.com/m.b.jewellers_mysore" target="_blank" rel="noreferrer">@m.b.jewellers_mysore</a></p></div>
      <div><h3>Online Orders</h3><p>Pan-India prepaid orders · Safe and Secure Delivery through our trusted logistics partner. Shipping charges are confirmed on WhatsApp before payment.</p></div>
    </div></section>;
}
