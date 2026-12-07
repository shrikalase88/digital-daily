export function SkeletonCard({ hasImage = true }: { hasImage?: boolean }) {
  return (
    <article className="editorial-surface flex flex-col w-full rounded-2xl overflow-hidden">
      {hasImage && (
        <div className="aspect-[16/10] w-full animate-pulse bg-white/[0.04]" />
      )}
      <div className="p-4 flex flex-col justify-between flex-1 space-y-3">
        <div className="space-y-2">
          <div className="h-4 w-full rounded animate-pulse bg-white/[0.05]" />
          <div className="h-4 w-3/4 rounded animate-pulse bg-white/[0.05]" />
        </div>
        <div className="h-3 w-28 rounded animate-pulse bg-white/[0.04]" />
      </div>
    </article>
  );
}

export function SkeletonHero() {
  return (
    <div className="grid gap-6 lg:grid-cols-12 mb-10">
      <div className="editorial-surface rounded-2xl overflow-hidden lg:col-span-8">
        <div className="aspect-[16/9] w-full animate-pulse bg-white/[0.04]" />
        <div className="p-6 space-y-3">
          <div className="h-3 w-36 rounded animate-pulse bg-white/[0.05]" />
          <div className="h-7 w-4/5 rounded animate-pulse bg-white/[0.05]" />
          <div className="h-4 w-2/3 rounded animate-pulse bg-white/[0.04]" />
        </div>
      </div>
      <div className="editorial-surface rounded-2xl p-5 lg:col-span-4 space-y-4">
        <div className="h-3 w-24 rounded animate-pulse bg-white/[0.05]" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-1.5 border-t border-white/[0.05] pt-3 first:border-0 first:pt-0">
              <div className="h-2.5 w-1/3 rounded animate-pulse bg-white/[0.04]" />
              <div className="h-3.5 w-full rounded animate-pulse bg-white/[0.05]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {[...Array(8)].map((_, i) => (
        <SkeletonCard key={i} hasImage={i % 3 !== 0} />
      ))}
    </div>
  );
}
