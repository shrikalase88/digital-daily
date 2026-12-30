export interface MarketQuote { symbol:string; price:number; change:number; changePercent:number; lastUpdated:string; series?:number[]; unit?:string; source?:string; stale?:boolean; ageMinutes?:number }
const RANGES: Record<string,[number,number,number]> = {
 "BSE Sensex":[20000,200000,15],"NSE Nifty":[5000,80000,15],
 "USD / INR":[50,130,8],"EUR / INR":[50,160,8],
 "Gold (COMEX)":[800,12000,15],"Crude WTI":[5,250,25],
 "Bitcoin":[5000,400000,40],"Ethereum":[50,30000,40],
};
export function validateQuote(q:MarketQuote, now=Date.now()): {quote:MarketQuote|null; issues:string[]} {
 const issues:string[]=[]; const r=RANGES[q.symbol];
 if(!Number.isFinite(q.price)||q.price<=0) issues.push(`${q.symbol}: non-positive price rejected`);
 if(r && (q.price<r[0]||q.price>r[1])) issues.push(`${q.symbol}: price ${q.price} outside sanity range ${r[0]}-${r[1]}, rejected`);
 if(r && Math.abs(q.changePercent)>r[2]) issues.push(`${q.symbol}: change ${q.changePercent}% exceeds sanity cap, rejected`);
 const t=Date.parse(q.lastUpdated);
 if(!Number.isFinite(t)) issues.push(`${q.symbol}: missing as-of time, rejected`);
 else if(t>now+5*60_000) issues.push(`${q.symbol}: future as-of time, rejected`);
 if(issues.length) return {quote:null,issues};
 const ageMinutes=Math.max(0,Math.round((now-t)/60000));
 return {quote:{...q,source:q.source??"Yahoo Finance",ageMinutes,stale:ageMinutes>180},issues};
}
export function validateQuotes(quotes:MarketQuote[], now=Date.now()){
 const issues:string[]=[]; let out:MarketQuote[]=[];
 for(const q of quotes){const v=validateQuote(q,now); issues.push(...v.issues); if(v.quote) out.push(v.quote);}
 const usd=out.find(q=>q.symbol==="USD / INR"); const eur=out.find(q=>q.symbol==="EUR / INR");
 if(usd&&eur){const cross=eur.price/usd.price; if(cross<0.85||cross>1.4){issues.push(`EUR/USD cross-rate ${cross.toFixed(3)} implausible; EUR/INR withheld`); out=out.filter(q=>q.symbol!=="EUR / INR");}}
 return {quotes:out,issues};
}
export function staleLabel(q:MarketQuote){return q.stale?`Stale · ${q.ageMinutes} min old`:`As of ${new Date(q.lastUpdated).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"})} IST`}
