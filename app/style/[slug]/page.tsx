import { notFound } from "next/navigation";
import CategoryBrowser, { type BrowserParams } from "@/components/CategoryBrowser";
import { getCatalogue } from "@/lib/store";
export default async function StylePage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<BrowserParams> }) {
  const { slug } = await params; const sp = await searchParams;
  const { styleGroups, categories, pieces } = await getCatalogue();
  const group = styleGroups.find(g => g.slug === slug);
  if (!group) notFound();
  const catIds = new Set(categories.filter(c => c.styleGroupId === group.id).map(c => c.id));
  return <CategoryBrowser title={group.name} basePath={`/style/${slug}`} pieces={pieces.filter(p => catIds.has(p.categoryId))} sp={sp} />;
}
