import Link from "next/link";
import AdminShell, { adminContext } from "@/components/AdminShell";
import { serviceClient, supabaseConfigured } from "@/lib/supabase";

type Ev={event:string;path:string;piece_code:string|null;category:string|null;search_term:string|null;referrer:string|null;visitor_id:string|null;session_id:string|null;device:string|null;created_at:string};
function top(rows:Ev[],key:(e:Ev)=>string|null|undefined,n=10){
  const m=new Map<string,number>();
  for(const r of rows){const k=key(r);if(k)m.set(k,(m.get(k)||0)+1)}
  return [...m.entries()].sort((a,b)=>b[1]-a[1]).slice(0,n);
}
function Table({title,rows}:{title:string;rows:[string,number][]}){
  return <div className="analytics-box"><h3>{title}</h3>{rows.length?<table><tbody>{rows.map(([k,v])=><tr key={k}><td>{k}</td><td>{v}</td></tr>)}</tbody></table>:<p>No data yet.</p>}</div>;
}
export default async function AnalyticsPage({searchParams}:{searchParams:Promise<{days?:string}>}){
  const {staff,data}=await adminContext();
  const sp=await searchParams;
  const days=[7,30,90].includes(Number(sp.days))?Number(sp.days):30;
  let events:Ev[]=[]; let tableMissing=false;
  if(supabaseConfigured()){
    const since=new Date(Date.now()-days*864e5).toISOString();
    const {data:rows,error}=await serviceClient().from("analytics_events").select("*").gte("created_at",since).order("created_at",{ascending:false}).limit(20000);
    if(error)tableMissing=true; else events=(rows??[]) as Ev[];
  }
  const count=(name:string)=>events.filter(e=>e.event===name).length;
  const visitors=new Set(events.map(e=>e.visitor_id).filter(Boolean)).size;
  const sessions=new Set(events.map(e=>e.session_id).filter(Boolean)).size;
  const productViews=count("product_view"), wa=count("whatsapp_click");
  const conversion=productViews?((wa/productViews)*100).toFixed(1):"0";
  const pieceName=(code:string)=>{const p=data.pieces.find(x=>x.code===code);return p?`${p.name} (${code})`:code};
  const byDay=new Map<string,number>();
  for(let i=days-1;i>=0;i--){const d=new Date(Date.now()-i*864e5);byDay.set(d.toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"}),0)}
  for(const e of events.filter(x=>x.event==="page_view")){
    const k=new Date(e.created_at).toLocaleDateString("en-IN",{day:"numeric",month:"short",timeZone:"Asia/Kolkata"});
    if(byDay.has(k))byDay.set(k,(byDay.get(k)||0)+1);
  }
  const dayRows=[...byDay.entries()].slice(-14);
  const maxDay=Math.max(1,...dayRows.map(r=>r[1]));
  const cards:[string,number|string][]=[
    ["Visitors",visitors],["Visits (sessions)",sessions],["Page views",count("page_view")],
    ["Product views",productViews],["WhatsApp enquiries",wa],["Enquiry rate",`${conversion}%`],
    ["Searches",count("search")],["Shares",count("share_click")],["Wishlist adds",count("wishlist_add")],
    ["Category views",count("category_view")],["Calls tapped",count("call_click")],
  ];
  return <AdminShell demo={data.demo} actor={staff.actor}>
    <h3>Website Analytics — last {days} days</h3>
    <p>{[7,30,90].map(d=><span key={d}><Link href={`/admin/analytics?days=${d}`} style={{fontWeight:d===days?700:400}}>{d} days</Link>{" · "}</span>)}</p>
    {tableMissing&&<p className="demo-banner">Analytics table is being set up. Numbers will start after setup.</p>}
    {!events.length&&!tableMissing&&<p>Counting starts from now — visits, searches, product views and WhatsApp taps will appear here as customers use the website.</p>}
    <div className="analytics-cards">{cards.map(([k,v])=><div className="analytics-card" key={k}><b>{v}</b>{k}</div>)}</div>
    <div className="analytics-box"><h3>Daily page views</h3>
      {dayRows.map(([d,v])=><div className="bar-row" key={d}><span>{d}</span><div className="bar-track"><div className="bar-fill" style={{width:`${(v/maxDay)*100}%`}}/></div><span>{v}</span></div>)}
    </div>
    <div className="analytics-grid">
      <Table title="Most viewed designs" rows={top(events.filter(e=>e.event==="product_view"),e=>e.piece_code?pieceName(e.piece_code):null)}/>
      <Table title="Most WhatsApp enquiries" rows={top(events.filter(e=>e.event==="whatsapp_click"),e=>e.piece_code?pieceName(e.piece_code):"General WhatsApp")}/>
      <Table title="Most searched" rows={top(events.filter(e=>e.event==="search"),e=>e.search_term)}/>
      <Table title="Most viewed categories" rows={top(events.filter(e=>e.event==="category_view"),e=>e.category)}/>
      <Table title="Most shared designs" rows={top(events.filter(e=>e.event==="share_click"),e=>e.piece_code?pieceName(e.piece_code):null)}/>
      <Table title="Most wishlisted" rows={top(events.filter(e=>e.event==="wishlist_add"),e=>e.piece_code?pieceName(e.piece_code):null)}/>
      <Table title="Top pages" rows={top(events.filter(e=>e.event==="page_view"),e=>e.path)}/>
      <Table title="Visitors came from" rows={top(events,e=>{try{return e.referrer?new URL(e.referrer).hostname:"Direct / WhatsApp / Instagram app"}catch{return "Direct"}})}/>
      <Table title="Device" rows={top(events.filter(e=>e.event==="page_view"),e=>e.device)}/>
    </div>
    <p style={{marginTop:"1rem"}}>WhatsApp enquiries = customers who tapped an enquiry button on the website. No customer names or phone numbers are collected in analytics.</p>
  </AdminShell>;
}
