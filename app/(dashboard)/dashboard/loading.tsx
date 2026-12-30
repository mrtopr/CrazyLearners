import { SkeletonBlock, Spinner } from '../../components/Loaders';

export default function Loading() {
  return (
    <div className="page-container py-6 md:py-10 space-y-5" aria-busy="true" aria-label="Loading study desk">
      <div className="flex items-center justify-between gap-3 pb-5 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2.5">
          <SkeletonBlock className="h-8 w-64 max-w-[70vw] rounded-lg" />
          <SkeletonBlock className="h-4 w-80 max-w-[80vw] rounded-md" />
        </div>
        <Spinner size="sm" label="Loading your plan…" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 surface-card p-5 sm:p-6 space-y-4">
          <SkeletonBlock className="h-6 w-44 rounded-md" />
          <div className="space-y-2.5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-2xl border p-4 space-y-2.5" style={{ borderColor: 'var(--border-1)' }}>
                <SkeletonBlock className="h-4 w-3/4 rounded-md" />
                <SkeletonBlock className="h-3 w-1/2 rounded-md" />
                <SkeletonBlock className="h-8 w-24 rounded-lg" />
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 surface-card p-5 sm:p-6 space-y-4">
          <SkeletonBlock className="h-5 w-32 rounded-md" />
          <SkeletonBlock className="h-24 w-24 rounded-full mx-auto" />
          <SkeletonBlock className="h-9 w-full rounded-lg" />
          <SkeletonBlock className="h-4 w-40 rounded-md mx-auto" />
        </div>
      </div>
    </div>
  );
}
