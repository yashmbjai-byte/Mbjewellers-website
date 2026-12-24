"use client";
import { useState } from "react";
import { track } from "@/lib/analytics-client";
export default function ShareButton({code,name,weight,compact}:{code:string;name:string;weight:string;compact?:boolean}){
  const [msg,setMsg]=useState("");
  const share=async()=>{
    const url=`${location.origin}/piece/${encodeURIComponent(code)}`;
    const text=`${name} — ${weight} (Code ${code}) at M.B.Jewellers`;
    track("share_click",{pieceCode:code});
    try{
      if(navigator.share){await navigator.share({title:`${name} — M.B.Jewellers`,text,url});}
      else{await navigator.clipboard.writeText(`${text}\n${url}`);setMsg("Link copied ✓");setTimeout(()=>setMsg(""),2200);}
    }catch{/* user cancelled */}
  };
  if(compact)return <button className="share-btn compact" aria-label={`Share ${name}`} title="Share design" onClick={share}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="6" cy="12" r="2.5"/><circle cx="17" cy="5" r="2.5"/><circle cx="17" cy="19" r="2.5"/><path d="M8.2 10.8 14.8 6.2M8.2 13.2l6.6 4.6"/></svg></button>;
  return <span style={{display:"inline-flex",alignItems:"center",gap:".5rem"}}><button className="btn gold" onClick={share}>Share Design</button>{msg&&<small>{msg}</small>}</span>;
}
