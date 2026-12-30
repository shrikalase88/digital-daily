"use client";
import { useState } from "react";
import { Button } from "@astryxdesign/core/Button";
export default function WaitlistForm(){
 const [email,setEmail]=useState("");const [msg,setMsg]=useState("");const [busy,setBusy]=useState(false);
 const submit=async(e:React.FormEvent)=>{e.preventDefault();
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())){setMsg("Enter a valid email address.");return}
  setBusy(true);
  try{localStorage.setItem("digital-daily-pro-waitlist-email",email.trim())}catch{}
  try{const res=await fetch("/api/waitlist",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:email.trim(),plan:"pro"})});
   const d=await res.json().catch(()=>({}));
   setMsg(res.ok?(d.message||"You're on the Pro waitlist."):(d.error||"Saved on this device only — delivery not live yet."));
  }catch{setMsg("Saved on this device only — network/provider unavailable.")}
  setBusy(false);};
 return <form onSubmit={submit} className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap">
  <label className="sr-only" htmlFor="waitlist-email">Email</label>
  <input id="waitlist-email" type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" className="min-h-11 w-full min-w-0 flex-1 rounded-lg border border-black/15 bg-white px-3.5 py-2.5 text-base sm:text-sm"/>
  <Button label={busy?"Joining…":"Join waitlist"} variant="primary" type="submit" isLoading={busy} isDisabled={busy} />
  {msg&&<p role="status" className="min-w-0 break-words text-xs leading-relaxed text-zinc-700 sm:basis-full">{msg} No payment taken.</p>}
 </form>}
