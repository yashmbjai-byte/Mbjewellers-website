import CategoryBrowser, { type BrowserParams } from "@/components/CategoryBrowser";
import { getCatalogue } from "@/lib/store";
export default async function SearchPage({ searchParams }: { searchParams: Promise<BrowserParams> }) {
  const sp = await searchParams;
  const { pieces } = await getCatalogue();
  return <CategoryBrowser title="Search Designs" basePath="/search" pieces={pieces} sp={sp} />;
}
