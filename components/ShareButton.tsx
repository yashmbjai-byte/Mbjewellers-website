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
  if(compact)return <button className="share-btn compact" aria-label={`Share ${name}`} title="Share design" onClick={share}>↗</button>;
  return <span style={{display:"inline-flex",alignItems:"center",gap:".5rem"}}><button className="btn gold" onClick={share}>↗ Share Design</button>{msg&&<small>{msg}</small>}</span>;
}
