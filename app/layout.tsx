import type { Metadata } from "next";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AuthHashRedirect from "@/components/auth-hash";
import { getCatalogue } from "@/lib/store";
export const metadata: Metadata = {
  title: "M.B.Jewellers — A Golden Promise for Lifetime",
  description: "916 hallmark gold jewellery from M.B.Jewellers, Kuvempunagar, Mysore. Browse designs and enquire on WhatsApp.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://mbjewellersmysore.com"),
};
export const dynamic = "force-dynamic";
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const { styleGroups, categories } = await getCatalogue();
  return (
    <html lang="en"><body>
      <AuthHashRedirect />
      <Header groups={styleGroups} categories={categories} />
      <main>{children}</main>
      <Footer />
    </body></html>
  );
}
