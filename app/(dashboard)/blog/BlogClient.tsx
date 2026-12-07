'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight, BookOpen, Search } from 'lucide-react';
import { BlogPost } from '@/lib/catalog';

const CATEGORIES = ['All', 'JEE Main', 'NEET', 'JEE Advanced', 'Resources', 'Study Plans'] as const;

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
    default:
      return 'badge-neutral';
  }
}

function formatDate(d: string) {
  return new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export default function BlogClient({ posts }: { posts: BlogPost[] }) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [search, setSearch] = useState('');

  const filtered = posts.filter((p) => {
    const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.excerpt.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const featuredPosts = filtered.filter((p) => p.featured);
  const regularPosts = filtered.filter((p) => !p.featured);

  return (
    <div className="page-container py-8 md:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
        <div className="space-y-2 max-w-2xl">
          <h1 className="font-display text-3xl sm:text-4xl tracking-tight" style={{ color: 'var(--text-1)' }}>
            JEE &amp; NEET Study Journal
          </h1>
          <p className="text-sm sm:text-base" style={{ color: 'var(--text-3)' }}>
            Chapter weightage breakdowns, daily study routines, NCERT benchmarks, and honest exam strategy guides.
          </p>
        </div>

        <div className="relative w-full lg:w-80">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--text-3)' }} />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search guides, topics, weightage…"
            className="input-base pl-10"
            aria-label="Search study blog"
          />
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-2">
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
                color: active ? '#FFFFFF' : 'var(--text-2)',
              }}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* Featured Guides */}
      {featuredPosts.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {featuredPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="surface-card-interactive p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <span className={`badge ${categoryBadge(post.category)}`}>{post.category}</span>
                  <span className="badge badge-terracotta">Featured Guide</span>
                </div>
                <h2 className="font-display text-2xl leading-snug" style={{ color: 'var(--text-1)' }}>
                  {post.title}
                </h2>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between pt-4 border-t text-xs" style={{ borderColor: 'var(--border-1)' }}>
                <div className="flex items-center gap-3 font-mono-tabular" style={{ color: 'var(--text-3)' }}>
                  <span className="inline-flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{formatDate(post.date)}</span>
                  <span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{post.readTime}</span>
                </div>
                <span className="inline-flex items-center gap-1 font-bold" style={{ color: 'var(--brand)' }}>
                  Read Guide <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* All Articles Grid */}
      {filtered.length === 0 ? (
        <div className="surface-card p-12 text-center space-y-2">
          <BookOpen className="w-8 h-8 mx-auto" style={{ color: 'var(--text-4)' }} />
          <p className="text-base font-bold" style={{ color: 'var(--text-1)' }}>No articles found</p>
          <p className="text-sm" style={{ color: 'var(--text-3)' }}>Try clearing your search or choosing All categories.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {regularPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="surface-card-interactive p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <span className={`badge ${categoryBadge(post.category)}`}>{post.category}</span>
                <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text-1)' }}>
                  {post.title}
                </h3>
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
        className="surface-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        style={{ backgroundColor: 'var(--surface-inset)' }}
      >
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
            Put these strategies into immediate practice
          </h2>
          <p className="text-sm mt-1" style={{ color: 'var(--text-3)' }}>
            Access PYQ papers, NCERT volumes, and the NTA-mode CBT simulator with zero login required.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link href="/pyqs" className="btn btn-secondary text-xs px-4 py-2.5">PYQ Bank</Link>
          <Link href="/cbt" className="btn btn-primary text-xs px-4 py-2.5">Launch CBT Mock</Link>
        </div>
      </div>
    </div>
  );
}
