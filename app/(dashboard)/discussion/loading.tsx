import { SkeletonBlock, Spinner } from '../../components/Loaders';

export default function Loading() {
  return (
    <div className="page-container pt-5 pb-8 md:py-8 space-y-3 max-w-3xl mx-auto" aria-busy="true" aria-label="Loading discussion">
      <div className="flex gap-1.5 overflow-hidden" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((i) => <SkeletonBlock key={i} className="h-8 w-24 rounded-full shrink-0" />)}
      </div>
      <section className="surface-card overflow-hidden" aria-hidden="true">
        <div className="px-4 sm:px-5 py-3 border-b flex items-center gap-3" style={{ borderColor: 'var(--border-1)' }}>
          <SkeletonBlock className="h-9 w-9 rounded-full shrink-0" />
          <div className="flex-1 space-y-1.5">
            <SkeletonBlock className="h-4 w-24 rounded-md" />
            <SkeletonBlock className="h-3 w-40 rounded-md" />
          </div>
          <Spinner size="xs" label="Connecting…" />
        </div>
        <div className="px-4 sm:px-5 py-5 space-y-4" style={{ backgroundColor: 'var(--surface-inset)' }}>
          {[62, 44, 70, 52].map((w, i) => (
            <div key={i} className={`flex ${i % 2 ? 'justify-end' : 'justify-start'}`}>
              <SkeletonBlock className="h-12 rounded-2xl" style={{ width: `${w}%` }} />
            </div>
          ))}
        </div>
        <div className="border-t px-4 sm:px-5 py-3.5 flex items-center gap-2" style={{ borderColor: 'var(--border-1)' }}>
          <SkeletonBlock className="h-11 flex-1 rounded-full" />
          <SkeletonBlock className="h-10 w-10 rounded-full shrink-0" />
        </div>
      </section>
    </div>
  );
}
