import { NextResponse } from "next/server";
import { getCatalogue } from "@/lib/store";
/** Public catalogue API — public fields only, private admin fields never included. */
export async function GET() {
  const { pieces } = await getCatalogue();
  return NextResponse.json(pieces);
}
