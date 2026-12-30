"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
function subscribe(cb:()=>void){window.addEventListener("dd-theme",cb);return()=>window.removeEventListener("dd-theme",cb)}
export default function ThemeToggle(){
 const dark=useSyncExternalStore(subscribe,()=>document.documentElement.dataset.theme==="dark",()=>false);
 const toggle=()=>{const next=!dark;document.documentElement.dataset.theme=next?"dark":"light";try{localStorage.setItem("digital-daily-theme",next?"dark":"light")}catch{}window.dispatchEvent(new Event("dd-theme"))};
 return <motion.button whileTap={{scale:.96}} onClick={toggle} aria-label={dark?"Switch to light theme":"Switch to dark theme"} aria-pressed={dark} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/[0.1] bg-white text-zinc-700 hover:text-[#1d1d1f]">{dark?<Sun size={15}/>:<Moon size={15}/>}</motion.button>;
}
