"use client";
import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { track } from "@/lib/analytics-client";
export default function AnalyticsTracker(){
  const path=usePathname(); const sp=useSearchParams();
  useEffect(()=>{
    if(!path||path.startsWith("/admin"))return;
    track("page_view");
    const piece=path.match(/^\/piece\/(.+)$/); if(piece)track("product_view",{pieceCode:decodeURIComponent(piece[1])});
    const cat=path.match(/^\/(?:category|style)\/(.+)$/); if(cat)track("category_view",{category:decodeURIComponent(cat[1])});
    const q=sp.get("q"); if(q)track("search",{searchTerm:q.slice(0,80)});
  },[path,sp]);
  useEffect(()=>{
    const onClick=(e:MouseEvent)=>{
      const a=(e.target as HTMLElement).closest("a") as HTMLAnchorElement|null; if(!a)return;
      const href=a.href||"";
      if(href.includes("wa.me/")){
        const m=decodeURIComponent(href).match(/Code[: -]*([A-Za-z0-9-]+)/i);
        const pm=location.pathname.match(/^\/piece\/(.+)$/);
        track("whatsapp_click",{pieceCode:m?.[1]||(pm?decodeURIComponent(pm[1]):undefined)});
      } else if(href.startsWith("tel:"))track("call_click");
    };
    document.addEventListener("click",onClick); return ()=>document.removeEventListener("click",onClick);
  },[]);
  return null;
}
