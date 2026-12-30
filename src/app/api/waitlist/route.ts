import { NextRequest, NextResponse } from "next/server";
import { getClientIP, checkRateLimit } from "@/lib/middleware";
export const dynamic="force-dynamic";
export async function POST(request:NextRequest){
 const rl=checkRateLimit(getClientIP(request)); if(!rl.allowed)return NextResponse.json({error:"Too many requests"},{status:429});
 let body:{email?:string;plan?:string}; try{body=await request.json()}catch{return NextResponse.json({error:"Invalid request"},{status:400})}
 const email=(body.email||"").trim().toLowerCase();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return NextResponse.json({error:"Enter a valid email address."},{status:400});
 const endpoint=process.env.WAITLIST_WEBHOOK_URL;
 if(!endpoint)return NextResponse.json({error:"Waitlist delivery is not configured yet. Your interest was saved on this device only.",configured:false},{status:503});
 try{
  const res=await fetch(endpoint,{method:"POST",headers:{"Content-Type":"application/json",...(process.env.WAITLIST_WEBHOOK_TOKEN?{Authorization:`Bearer ${process.env.WAITLIST_WEBHOOK_TOKEN}`}:{})},
   body:JSON.stringify({email,plan:body.plan||"pro",source:"digital-daily",ts:new Date().toISOString()}),signal:AbortSignal.timeout(6000)});
  if(!res.ok)throw new Error(String(res.status));
  return NextResponse.json({ok:true,message:"You're on the Pro waitlist. We'll email you at launch."});
 }catch{return NextResponse.json({error:"Waitlist provider did not accept the signup. Saved on this device only.",configured:true},{status:502})}
}
