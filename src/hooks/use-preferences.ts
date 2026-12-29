"use client";
import { useCallback, useSyncExternalStore } from "react";
export interface Preferences { follows:string[]; alertsEnabled:boolean; adFree:boolean; }
const KEY="digital-daily-preferences-v1"; const EMPTY:Preferences={follows:[],alertsEnabled:false,adFree:false};
let cached:Preferences|null=null; const listeners=new Set<()=>void>();
function read():Preferences{ if(typeof window==="undefined")return EMPTY; try{return {...EMPTY,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch{return EMPTY} }
function snap(){ if(cached===null)cached=read(); return cached; }
function sub(l:()=>void){listeners.add(l);return()=>{listeners.delete(l)}}
export function usePreferences(){
  const prefs=useSyncExternalStore(sub,snap,()=>EMPTY);
  const update=useCallback((patch:Partial<Preferences>)=>{cached={...snap(),...patch};try{localStorage.setItem(KEY,JSON.stringify(cached))}catch{} listeners.forEach(l=>l())},[]);
  const toggleFollow=useCallback((t:string)=>{const f=snap().follows;update({follows:f.includes(t)?f.filter(x=>x!==t):[...f,t]})},[update]);
  const exportSyncCode=useCallback(()=>btoa(unescape(encodeURIComponent(JSON.stringify({prefs:snap(),bookmarks:JSON.parse(localStorage.getItem("digital-daily-bookmarks")||"[]")})))),[]);
  const importSyncCode=useCallback((code:string)=>{try{const d=JSON.parse(decodeURIComponent(escape(atob(code.trim()))));if(d.prefs)update(d.prefs);if(Array.isArray(d.bookmarks))localStorage.setItem("digital-daily-bookmarks",JSON.stringify(d.bookmarks));return true}catch{return false}},[update]);
  return {prefs,update,toggleFollow,exportSyncCode,importSyncCode};
}
export const FOLLOW_SUGGESTIONS=["India","Markets","AI","Cricket","Sensex","Nifty","iPhone","Football","Startups","Gold"];
