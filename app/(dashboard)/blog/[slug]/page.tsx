import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft, ArrowRight, Calendar, Clock, ShieldCheck, BookOpenCheck, MonitorCheck } from 'lucide-react';
import { getAllBlogPosts, getBlogPostBySlug } from '@/lib/blog-store';

export function generateStaticParams() {
  return getAllBlogPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getBlogPostBySlug(slug);
  if (!post) return { title: 'Article Not Found' };
  const canonicalUrl = `https://crazylearners.in/blog/${post.slug}`;

  return {
    title: `${post.title} | CrazyLearners Study Journal`,
    description: post.excerpt,
    keywords: post.tags,
    authors: [{ name: 'Sachin Kumar', url: 'https://crazylearners.in' }],
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: 'CrazyLearners',
      locale: 'en_IN',
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date,
      section: post.category,
      tags: post.tags,
      authors: ['Sachin Kumar'],
      images: [
        {
          url: '/logo.png',
          width: 512,
          height: 512,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.excerpt,
      images: ['/logo.png'],
    },
  };
}

function estimateWordCount(post: NonNullable<ReturnType<typeof getBlogPostBySlug>>): number {
  const parts = [
    post.title,
    post.excerpt,
    post.keyTakeaway,
    ...post.sections.flatMap((s) => [
      s.heading,
      ...s.paragraphs,
      ...(s.bullets || []),
      ...(s.table ? s.table.headers.concat(...s.table.rows) : []),
    ]),
    ...(post.faqs ? post.faqs.flatMap((f) => [f.question, f.answer]) : []),
  ];
  return parts.join(' ').trim().split(/\s+/).length;
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const allPosts = getAllBlogPosts();
  const idx = allPosts.findIndex((p) => p.slug === slug);
  if (idx === -1) notFound();

  const post = allPosts[idx];
  const prevPost = idx > 0 ? allPosts[idx - 1] : null;
  const nextPost = idx < allPosts.length - 1 ? allPosts[idx + 1] : null;
  const relatedPosts = allPosts
    .filter((p) => p.slug !== post.slug && (p.category === post.category || p.featured))
    .slice(0, 3);

  const canonicalUrl = `https://crazylearners.in/blog/${post.slug}`;
  const wordCount = estimateWordCount(post);

  const formattedDate = new Date(post.date).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': canonicalUrl,
    },
    headline: post.title,
    description: post.excerpt,
    articleSection: post.category,
    keywords: post.tags.join(', '),
    wordCount,
    inLanguage: 'en-IN',
    datePublished: post.date,
    dateModified: post.date,
    author: {
      '@type': 'Person',
      name: 'Sachin Kumar',
      url: 'https://crazylearners.in',
    },
    publisher: {
      '@type': 'Organization',
      name: 'CrazyLearners',
      url: 'https://crazylearners.in',
      logo: {
        '@type': 'ImageObject',
        url: 'https://crazylearners.in/logo.png',
      },
    },
    about: [
      { '@type': 'Thing', name: 'JEE Main' },
      { '@type': 'Thing', name: 'NEET UG' },
      { '@type': 'Thing', name: 'NCERT Class 9 to 12' },
    ],
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://crazylearners.in' },
      { '@type': 'ListItem', position: 2, name: 'Study Journal', item: 'https://crazylearners.in/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonicalUrl },
    ],
  };

  const faqJsonLd =
    post.faqs && post.faqs.length > 0
      ? {
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: post.faqs.map((faq) => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: faq.answer,
            },
          })),
        }
      : null;

  return (
    <div className="page-container pt-5 pb-8 md:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      )}

      <nav className="mb-6 flex items-center gap-2 text-xs" aria-label="Breadcrumb" style={{ color: 'var(--text-3)' }}>
        <Link href="/blog" className="inline-flex items-center gap-1.5 font-semibold hover:underline" style={{ color: 'var(--brand)' }}>
          <ArrowLeft className="w-3.5 h-3.5" />
          Study Journal
        </Link>
        <span>/</span>
        <span className="truncate">{post.category}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <article className="lg:col-span-8 space-y-8">
          <header className="space-y-4 pb-5 md:pb-6 border-b" style={{ borderColor: 'var(--border-1)' }}>
            <div className="flex flex-wrap items-center gap-2">
              <span className="badge badge-terracotta">{post.category}</span>
              <span className="badge badge-sage">
                <ShieldCheck className="w-3 h-3" />
                Verified Study Guide
              </span>
            </div>

            <h1
              className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.12] tracking-tight"
              style={{ color: 'var(--text-1)' }}
            >
              {post.title}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed" style={{ color: 'var(--text-2)' }}>
              {post.excerpt}
            </p>

            <div className="flex flex-wrap items-center gap-4 text-xs font-mono-tabular pt-1" style={{ color: 'var(--text-3)' }}>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {formattedDate}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" />
                {post.readTime} read · ~{wordCount} words
              </span>
              <span>By Sachin Kumar · CrazyLearners Editorial</span>
            </div>

            {post.tags && post.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {post.tags.map((tag) => (
                  <span key={tag} className="badge badge-neutral text-[11px]">
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </header>

          {/* Direct Executive Answer / Key Takeaway (LLM & Snippet Optimized) */}
          <div className="surface-inset p-5 space-y-1.5" role="note" aria-label="Quick Summary">
            <p className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--brand)' }}>
              Key Takeaway · Quick Summary
            </p>
            <p className="text-sm sm:text-base font-medium leading-relaxed" style={{ color: 'var(--text-1)' }}>
              {post.keyTakeaway}
            </p>
          </div>

          <div className="prose-editorial">
            {post.sections.map((section, i) => (
              <section key={i} id={`section-${i}`}>
                <h2>{section.heading}</h2>
                {section.paragraphs.map((p, pIdx) => (
                  <p key={pIdx}>{p}</p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul>
                    {section.bullets.map((b, bIdx) => (
                      <li key={bIdx}>{b}</li>
                    ))}
                  </ul>
                )}
                {section.table && (
                  <div className="surface-card overflow-x-auto my-5">
                    <table>
                      {section.table.caption && <caption>{section.table.caption}</caption>}
                      <thead>
                        <tr>
                          {section.table.headers.map((header) => (
                            <th key={header} scope="col">
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            ))}
          </div>

          {post.faqs && post.faqs.length > 0 && (
            <section className="surface-card p-6 space-y-4">
              <h2 className="text-lg font-bold" style={{ color: 'var(--text-1)' }}>
                Frequently Asked Questions
              </h2>
              <div className="divide-y" style={{ borderColor: 'var(--border-1)' }}>
                {post.faqs.map((faq, fIdx) => (
                  <div key={fIdx} className="py-3.5 first:pt-0 last:pb-0 space-y-1.5">
                    <h3 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
                      {faq.question}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--text-2)' }}>
                      {faq.answer}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <nav
            className="pt-8 border-t grid grid-cols-1 sm:grid-cols-2 gap-4"
            style={{ borderColor: 'var(--border-1)' }}
            aria-label="Article navigation"
          >
            {prevPost ? (
              <Link href={`/blog/${prevPost.slug}`} className="surface-card p-4 hover:border-[var(--brand)] transition-colors">
                <span className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-3)' }}>
                  ← Previous Guide
                </span>
                <span className="text-sm font-bold line-clamp-2" style={{ color: 'var(--text-1)' }}>
                  {prevPost.title}
                </span>
              </Link>
            ) : (
              <div />
            )}

            {nextPost && (
              <Link href={`/blog/${nextPost.slug}`} className="surface-card p-4 text-right hover:border-[var(--brand)] transition-colors">
                <span className="text-[11px] font-semibold block mb-1" style={{ color: 'var(--text-3)' }}>
                  Next Guide →
                </span>
                <span className="text-sm font-bold line-clamp-2" style={{ color: 'var(--text-1)' }}>
                  {nextPost.title}
                </span>
              </Link>
            )}
          </nav>
        </article>

        <aside className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
          <div className="surface-card p-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
              In This Guide
            </h2>
            <ul className="space-y-2 text-sm">
              {post.sections.map((section, i) => (
                <li key={i}>
                  <a
                    href={`#section-${i}`}
                    className="block font-medium hover:underline"
                    style={{ color: 'var(--text-2)' }}
                  >
                    {section.heading}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {relatedPosts.length > 0 && (
            <div className="surface-card p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--text-3)' }}>
                Related Study Guides
              </h2>
              <div className="space-y-2.5">
                {relatedPosts.map((rp) => (
                  <Link
                    key={rp.slug}
                    href={`/blog/${rp.slug}`}
                    className="block text-xs font-semibold leading-snug hover:underline"
                    style={{ color: 'var(--text-1)' }}
                  >
                    → {rp.title}
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="surface-inset p-5 space-y-3">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text-1)' }}>
              Apply Directly
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--text-3)' }}>
              Pair this guide with official NCERT chapter PDFs and timed NTA-mode CBT mock questions.
            </p>
            <div className="flex flex-col gap-2 pt-1">
              <Link href="/cbt" className="btn btn-primary text-xs py-2 justify-between">
                <span className="inline-flex items-center gap-2"><MonitorCheck className="w-3.5 h-3.5" /> Start CBT Practice</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link href="/ncert" className="btn btn-secondary text-xs py-2 justify-between">
                <span className="inline-flex items-center gap-2"><BookOpenCheck className="w-3.5 h-3.5" /> Open NCERT Hub</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
