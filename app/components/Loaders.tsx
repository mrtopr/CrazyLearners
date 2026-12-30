import React from 'react';

type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg';

const SPINNER_SIZES: Record<SpinnerSize, string> = {
  xs: 'w-3.5 h-3.5 border-[2px]',
  sm: 'w-4 h-4 border-[2px]',
  md: 'w-6 h-6 border-[2.5px]',
  lg: 'w-9 h-9 border-[3px]',
};

export function Spinner({
  size = 'md',
  label,
  className = '',
}: {
  size?: SpinnerSize;
  label?: string;
  className?: string;
}) {
  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={label || 'Loading'}
      className={`inline-flex items-center gap-2 ${className}`}
    >
      <span
        className={`inline-block rounded-full animate-spin shrink-0 ${SPINNER_SIZES[size]}`}
        style={{
          borderColor: 'var(--border-2)',
          borderTopColor: 'var(--brand)',
        }}
      />
      {label ? (
        <span className="text-xs font-semibold" style={{ color: 'var(--text-2)' }}>
          {label}
        </span>
      ) : null}
    </span>
  );
}

export function SkeletonBlock({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return <div className={`skeleton ${className}`} style={style} aria-hidden="true" />;
}

export function WorkspacePageSkeleton({ statusText }: { statusText?: string }) {
  return (
    <div className="page-container py-8 md:py-10 space-y-8" aria-busy="true" aria-label="Loading page content">
      {/* Header + Spinner Status */}
      <div
        className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b"
        style={{ borderColor: 'var(--border-1)' }}
      >
        <div className="space-y-3 max-w-xl w-full">
          <SkeletonBlock className="h-9 w-72 max-w-full rounded-lg" />
          <SkeletonBlock className="h-4 w-full max-w-md" />
        </div>
        <div
          className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg border self-start sm:self-auto"
          style={{
            backgroundColor: 'var(--surface-card)',
            borderColor: 'var(--border-1)',
          }}
        >
          <Spinner size="sm" label={statusText || 'Loading Study Desk…'} />
        </div>
      </div>

      {/* KPI Row Skeleton */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="surface-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-3 w-20" />
              <SkeletonBlock className="h-7 w-7 rounded-lg" />
            </div>
            <SkeletonBlock className="h-7 w-24" />
            <SkeletonBlock className="h-3 w-28" />
          </div>
        ))}
      </div>

      {/* Filter Bar Skeleton */}
      <div className="surface-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <SkeletonBlock className="h-10 flex-1 rounded-lg" />
        <div className="flex gap-2">
          <SkeletonBlock className="h-9 w-16 rounded-lg" />
          <SkeletonBlock className="h-9 w-20 rounded-lg" />
          <SkeletonBlock className="h-9 w-20 rounded-lg" />
        </div>
      </div>

      {/* Cards Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="surface-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <SkeletonBlock className="h-5 w-20 rounded-md" />
              <SkeletonBlock className="h-4 w-12" />
            </div>
            <div className="space-y-2">
              <SkeletonBlock className="h-5 w-4/5" />
              <SkeletonBlock className="h-3.5 w-full" />
              <SkeletonBlock className="h-3.5 w-2/3" />
            </div>
            <div className="pt-3 border-t flex items-center justify-between" style={{ borderColor: 'var(--border-1)' }}>
              <SkeletonBlock className="h-3.5 w-24" />
              <SkeletonBlock className="h-8 w-24 rounded-lg" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function NoticesSkeleton() {
  return (
    <div
      className="surface-card divide-y overflow-hidden"
      style={{ borderColor: 'var(--border-1)' }}
      aria-busy="true"
      aria-label="Loading official notices"
    >
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <SkeletonBlock className="h-5 w-20 rounded-md" />
              <SkeletonBlock className="h-5 w-16 rounded-md" />
              <SkeletonBlock className="h-4 w-24" />
            </div>
            <SkeletonBlock className="h-5 w-5/6 max-w-xl" />
          </div>
          <SkeletonBlock className="h-9 w-32 rounded-lg shrink-0" />
        </div>
      ))}
    </div>
  );
}

export function DoubtAnswerSkeleton() {
  return (
    <article
      className="surface-card p-5 space-y-4"
      style={{ borderColor: 'var(--brand)' }}
      aria-busy="true"
      aria-label="Solving doubt"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SkeletonBlock className="h-5 w-16 rounded-md" />
          <SkeletonBlock className="h-5 w-28 rounded-md" />
        </div>
        <Spinner size="xs" label="Solving with NVIDIA NIM…" />
      </div>
      <SkeletonBlock className="h-5 w-3/4" />
      <div className="space-y-2">
        <SkeletonBlock className="h-3.5 w-full" />
        <SkeletonBlock className="h-3.5 w-11/12" />
        <SkeletonBlock className="h-3.5 w-4/5" />
      </div>
    </article>
  );
}

export function CBTSimulatorSkeleton({ title }: { title?: string }) {
  return (
    <div
      className="min-h-dvh flex flex-col"
      style={{ backgroundColor: 'var(--surface-bg)' }}
      aria-busy="true"
      aria-label="Loading CBT Simulator"
    >
      {/* Top Bar Skeleton */}
      <div
        className="h-16 border-b px-4 sm:px-6 flex items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--surface-card)', borderColor: 'var(--border-1)' }}
      >
        <div className="flex items-center gap-3">
          <SkeletonBlock className="h-8 w-8 rounded-lg" />
          <div className="space-y-1.5">
            <SkeletonBlock className="h-4 w-48" />
            <SkeletonBlock className="h-3 w-32" />
          </div>
        </div>
        <Spinner size="sm" label={title || 'Loading CBT Simulator…'} />
      </div>

      {/* Main Split Skeleton */}
      <div className="page-container flex-1 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 surface-card p-6 space-y-5">
          <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <SkeletonBlock className="h-5 w-36" />
            <SkeletonBlock className="h-5 w-20" />
          </div>
          <div className="space-y-2.5">
            <SkeletonBlock className="h-5 w-full" />
            <SkeletonBlock className="h-5 w-11/12" />
            <SkeletonBlock className="h-5 w-2/3" />
          </div>
          <div className="space-y-3 pt-2">
            {[0, 1, 2, 3].map((opt) => (
              <SkeletonBlock key={opt} className="h-12 w-full rounded-xl" />
            ))}
          </div>
        </div>

        <aside className="lg:col-span-4 surface-card p-5 space-y-4 h-fit">
          <SkeletonBlock className="h-5 w-40" />
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 15 }).map((_, idx) => (
              <SkeletonBlock key={idx} className="h-9 w-full rounded-lg" />
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
