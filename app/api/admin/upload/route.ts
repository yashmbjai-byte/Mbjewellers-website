import { NextRequest, NextResponse } from "next/server";
import { isDemo, requireStaff } from "@/lib/store";
import { serviceClient } from "@/lib/supabase";
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
const VIDEO_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const MAX_IMAGE = 8 * 1024 * 1024, MAX_VIDEO = 60 * 1024 * 1024;
export async function POST(req: NextRequest) {
  const staff = await requireStaff();
  if (!staff) return NextResponse.json({ error: "Not authorised" }, { status: 401 });
  const file = (await req.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "No file" }, { status: 400 });
  const kind = IMAGE_TYPES.includes(file.type) ? "image" : VIDEO_TYPES.includes(file.type) ? "video" : null;
  if (!kind) return NextResponse.json({ error: "Only JPG/PNG/WebP photos or MP4/MOV/WebM videos allowed" }, { status: 400 });
  if (file.size > (kind === "image" ? MAX_IMAGE : MAX_VIDEO))
    return NextResponse.json({ error: `File too large (max ${kind === "image" ? "8 MB" : "60 MB"})` }, { status: 400 });
  if (isDemo()) return NextResponse.json({ demo: true, kind, name: file.name, note: "Demo mode: file checked but not stored. Connect Supabase Storage to save uploads." });
  const sb = serviceClient();
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
  const { error } = await sb.storage.from("product-media").upload(path, file, { contentType: file.type });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  const { data } = sb.storage.from("product-media").getPublicUrl(path);
  return NextResponse.json({ url: data.publicUrl, kind });
}
