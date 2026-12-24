import { NextResponse } from "next/server";
import { z } from "zod";
import { serviceClient, supabaseConfigured } from "@/lib/supabase";
const Body=z.object({
  event:z.enum(["page_view","product_view","category_view","search","whatsapp_click","share_click","wishlist_add","wishlist_remove","call_click"]),
  path:z.string().max(200), pieceCode:z.string().max(40).optional(), category:z.string().max(80).optional(),
  searchTerm:z.string().max(80).optional(), referrer:z.string().max(300).optional(),
  visitorId:z.string().max(80), sessionId:z.string().max(80), device:z.string().max(20).optional(),
});
export async function POST(req:Request){
  try{
    const b=Body.parse(await req.json());
    if(b.path.startsWith("/admin"))return NextResponse.json({ok:true});
    if(supabaseConfigured()){
      await serviceClient().from("analytics_events").insert({
        event:b.event,path:b.path,piece_code:b.pieceCode||null,category:b.category||null,
        search_term:b.searchTerm?.toLowerCase()||null,referrer:b.referrer||null,
        visitor_id:b.visitorId,session_id:b.sessionId,device:b.device||null,
      });
    }
  }catch{/* analytics must never break the shop */}
  return NextResponse.json({ok:true});
}
