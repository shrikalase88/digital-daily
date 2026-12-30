export function SkeletonCard({ hasImage = true }: { hasImage?: boolean }) {
  return (
    <article className="editorial-surface flex flex-col w-full rounded-2xl overflow-hidden">
      {hasImage && (
        <div className="aspect-[16/10] w-full dd-shimmer" />
      )}
      <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
        <div className="space-y-2">
          <div className="h-4 w-full rounded dd-shimmer" />
          <div className="h-4 w-3/4 rounded dd-shimmer" />
        </div>
        <div className="h-3 w-28 rounded dd-shimmer" />
      </div>
    </article>
  );
}

export function SkeletonHero() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-12 mb-10">
      <div className="editorial-surface rounded-2xl overflow-hidden lg:col-span-8">
        <div className="aspect-[16/9] w-full dd-shimmer" />
        <div className="p-6 space-y-3">
          <div className="h-3 w-36 rounded dd-shimmer" />
          <div className="h-7 w-4/5 rounded dd-shimmer" />
          <div className="h-4 w-2/3 rounded dd-shimmer" />
        </div>
      </div>
      <div className="editorial-surface rounded-2xl p-5 lg:col-span-4 space-y-4">
        <div className="h-3 w-24 rounded dd-shimmer" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="flex gap-3 border-t border-black/[0.06] pt-3 first:border-0 first:pt-0">
              <div className="flex-1 space-y-1.5"><div className="h-2.5 w-1/3 rounded dd-shimmer" /><div className="h-3.5 w-full rounded dd-shimmer" /></div>
              <div className="aspect-[4/3] w-[76px] shrink-0 rounded-lg dd-shimmer" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid() {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <SkeletonCard key={i} hasImage />
      ))}
    </div>
  );
}
