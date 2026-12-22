'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import type { BlogPost } from '@/lib/catalog';

/** Lightweight card projection — full article bodies stay server-side. */
export interface BlogCardPost {
  slug: string;
  title: string;
  excerpt: string;
  date: string;
  readTime: string;
  category: BlogPost['category'];
  tags: string[];
  featured: boolean;
}

const CATEGORIES: string[] = [
  'All',
  'Board Exams',
  'Study Habits',
  'JEE Main',
  'NEET',
  'Mindset & Future',
  'JEE Advanced',
  'Study Plans',
  'Resources',
];

function categoryBadge(cat: BlogPost['category']) {
  switch (cat) {
    case 'JEE Main':
      return 'badge-cobalt';
    case 'NEET':
      return 'badge-sage';
    case 'JEE Advanced':
      return 'badge-terracotta';
    case 'Study Plans':
      return 'badge-amber';
    case 'Board Exams':
      return 'badge-cobalt';
    case 'Study Habits':
      return 'badge-sage';
    case 'Mindset & Future':
      return 'badge-amber';
    default:
      return 'badge-neutral';
  }
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function BlogClient({ posts }: { posts: BlogCardPost[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const matchSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.excerpt.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [posts, selectedCategory, search]);

  return (
    <div className="page-container pt-5 pb-8 md:py-10">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-1.5 max-w-2xl">
          <h1 className="font-display text-[26px] leading-[1.2] font-bold tracking-tight sm:text-4xl" style={{ color: 'var(--text-1)' }}>
            Student Study Guides
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            {posts.length} practical guides on board exams, study habits, JEE &amp; NEET strategy,
            focus, memory and mindset — search any topic and start improving today.
          </p>
        </div>

        <div className="relative w-full lg:w-80 shrink-0">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides — e.g. 95%, JEE mistakes, phone…"
            className="input-base pl-10"
            aria-label="Search study guides"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2 mt-6">
        {CATEGORIES.map((c) => {
          const active = selectedCategory === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => setSelectedCategory(c)}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? 'var(--brand)' : 'var(--surface-card)',
                borderColor: active ? 'var(--brand)' : 'var(--border-2)',
                color: active ? 'var(--brand-contrast)' : 'var(--text-2)',
              }}
            >
              {c}
            </button>
          );
        })}
        <span className="ml-auto self-center text-xs font-mono-tabular" style={{ color: 'var(--text-4)' }}>
          {filtered.length} guide{filtered.length === 1 ? '' : 's'}
        </span>
      </div>

      {/* Article Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-2 mt-6">
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: 'var(--text-4)' }} />
          <p className="text-base font-bold" style={{ color: 'var(--text-1)' }}>No guides found</p>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Try a different search word or choose All categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mt-6">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className={`badge ${categoryBadge(post.category)}`}>{post.category}</span>
                  {post.featured && <span className="badge badge-terracotta">★ Featured</span>}
                </div>
                <h2 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  {post.title}
                </h2>
                <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-3)' }}>
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-3 border-t text-xs font-mono-tabular" style={{ borderColor: 'var(--border-1)', color: 'var(--text-3)' }}>
                <span>{formatDate(post.date)}</span>
                <span>{post.readTime} read</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Action Footer Callout */}
      <div
        className="surface-card p-6 mt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--surface-inset)' }}
      >
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Turn reading into marks
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
            Practise with previous-year questions and full CBT mocks — free, no login needed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link href="/pyqs" className="btn btn-secondary text-xs px-4 py-2.5">PYQ Bank</Link>
          <Link href="/cbt" className="btn btn-primary text-xs px-4 py-2.5">
            CBT Mock <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
