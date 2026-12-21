import { notFound } from "next/navigation";
import CategoryBrowser, { type BrowserParams } from "@/components/CategoryBrowser";
import { getCatalogue } from "@/lib/store";
export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<BrowserParams> }) {
  const { slug } = await params; const sp = await searchParams;
  const { categories, pieces } = await getCatalogue();
  const cat = categories.find(c => c.slug === slug);
  if (!cat) notFound();
  return <CategoryBrowser title={cat.name} basePath={`/category/${slug}`} pieces={pieces.filter(p => p.categoryId === cat.id)} sp={sp} />;
}
