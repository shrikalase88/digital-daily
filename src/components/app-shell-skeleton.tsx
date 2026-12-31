import { SkeletonHero, SkeletonGrid } from "@/components/skeleton-card";
export default function AppShellSkeleton(){
 return <div className="relative min-h-screen pb-mobile-dock" role="status" aria-label="Loading Digital Daily">
  <header className="border-b border-black/[0.08] px-4 py-4 sm:px-6"><p className="font-[family-name:var(--font-editorial)] text-2xl font-bold">Digital Daily</p><p className="mt-1 text-xs text-zinc-500">Loading today&apos;s briefing…</p></header>
  <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 space-y-6"><SkeletonHero/><SkeletonGrid/></div>
 </div>;
}
