"use client";
export type AnalyticsEvent = "page_view"|"product_view"|"category_view"|"search"|"whatsapp_click"|"share_click"|"wishlist_add"|"wishlist_remove"|"call_click";
function id(key:string){try{let v=localStorage.getItem(key);if(!v){v=crypto.randomUUID();localStorage.setItem(key,v)}return v}catch{return "unknown"}}
function sessionId(){try{let v=sessionStorage.getItem("mb-session");if(!v){v=crypto.randomUUID();sessionStorage.setItem("mb-session",v)}return v}catch{return "unknown"}}
export function track(event:AnalyticsEvent, extra:Record<string,string|undefined>={}){
  if(typeof window==="undefined"||location.pathname.startsWith("/admin"))return;
  const body={event,path:location.pathname,pieceCode:extra.pieceCode,category:extra.category,searchTerm:extra.searchTerm,referrer:document.referrer||undefined,visitorId:id("mb-visitor"),sessionId:sessionId(),device:/Mobi|Android|iPhone/i.test(navigator.userAgent)?"mobile":"desktop"};
  try{fetch("/api/analytics",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body),keepalive:true}).catch(()=>{})}catch{}
}
