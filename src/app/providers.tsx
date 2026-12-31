'use client';
import Link from 'next/link';
import { useEffect, useSyncExternalStore } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { LinkProvider } from '@astryxdesign/core/Link';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { applyTheme, getTheme, subscribeTheme } from '@/lib/theme';
import NavTracker from '@/components/nav-tracker';
export function Providers({children}:{children:React.ReactNode}){
  const mode=useSyncExternalStore(subscribeTheme,getTheme,()=>'light' as const);
  // Re-assert after mount/mode change: Astryx's root sync (and its cleanup,
  // which removes data-theme) can race the inline theme script on subpage
  // reloads, leaving dataset/inline backgrounds out of step with `mode`.
  useEffect(()=>{ applyTheme(mode,false); },[mode]);
  return <Theme theme={neutralTheme} mode={mode}><LinkProvider component={Link}><NavTracker/>{children}</LinkProvider></Theme>;
}
