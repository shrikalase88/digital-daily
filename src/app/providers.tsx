'use client';
import Link from 'next/link';
import { useSyncExternalStore } from 'react';
import { Theme } from '@astryxdesign/core/theme';
import { LinkProvider } from '@astryxdesign/core/Link';
import { neutralTheme } from '@astryxdesign/theme-neutral/built';
import { getTheme, subscribeTheme } from '@/lib/theme';
import NavTracker from '@/components/nav-tracker';
export function Providers({children}:{children:React.ReactNode}){
  const mode=useSyncExternalStore(subscribeTheme,getTheme,()=>'light' as const);
  return <Theme theme={neutralTheme} mode={mode}><LinkProvider component={Link}><NavTracker/>{children}</LinkProvider></Theme>;
}
