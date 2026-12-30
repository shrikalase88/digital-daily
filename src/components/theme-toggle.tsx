"use client";
import { useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { motion } from "framer-motion";
import { getTheme, subscribeTheme, toggleTheme } from "@/lib/theme";
export default function ThemeToggle(){
 const dark=useSyncExternalStore(subscribeTheme,()=>getTheme()==="dark",()=>false);
 return <motion.button type="button" whileTap={{scale:.96}} onClick={toggleTheme} aria-label={dark?"Switch to light theme":"Switch to dark theme"} aria-pressed={dark} title={dark?"Light mode":"Dark mode"} className="dd-theme-toggle flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-black/[0.1] bg-white text-zinc-700 hover:text-[#1d1d1f]">{dark?<Sun size={17}/>:<Moon size={17}/>}</motion.button>;
}
