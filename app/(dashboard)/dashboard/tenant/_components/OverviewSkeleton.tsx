export function OverviewMetricsSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-[#dfe3d7] bg-white p-5 shadow-xs space-y-3 dark:border-[#24342d] dark:bg-[#16221e]"
        >
          <div className="flex items-center justify-between">
            <div className="h-4 w-24 rounded bg-[#e9eddf] dark:bg-[#24342d]" />
            <div className="h-10 w-10 rounded-xl bg-[#f2f4ec] dark:bg-[#1c2b25]" />
          </div>
          <div className="h-8 w-16 rounded-lg bg-[#e9eddf] dark:bg-[#24342d]" />
          <div className="h-3 w-32 rounded bg-[#f2f4ec] dark:bg-[#1c2b25]" />
        </div>
      ))}
    </div>
  );
}

export function OverviewContentSkeleton() {
  return (
    <div className="space-y-6">
      <OverviewMetricsSkeleton />

      <div className="grid grid-cols-1 gap-6 animate-pulse">
        <div className="rounded-2xl border border-[#dfe3d7] bg-white p-6 space-y-4 dark:border-[#24342d] dark:bg-[#16221e]">
          <div className="h-5 w-40 rounded bg-[#e9eddf] dark:bg-[#24342d]" />
          <div className="space-y-3">
            {[1, 2].map((i) => (
              <div key={i} className="h-12 w-full rounded-xl bg-[#f2f4ec] dark:bg-[#1c2b25]" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
