import type { Metadata } from 'next';
import { getAllBlogPosts } from '@/lib/blog-store';
import BlogClient from './BlogClient';

export const metadata: Metadata = {
  title: 'Student Study Guides: Board Exams, JEE, NEET, Habits & Mindset | CrazyLearners',
  description:
    '120+ practical guides for Class 9–12 students: how to score 95% in boards, study habits, focus & memory techniques, JEE Main and NEET mistakes to avoid, and exam mindset — with PYQ/CBT practice.',
  keywords: [
    'how to score 95 percent in class 10',
    'how to score 95 percent in class 12',
    'how to study effectively',
    'study habits for students',
    'JEE Main mistakes to avoid',
    'NEET preparation strategy',
    'how to concentrate while studying',
    'board exam revision plan',
  ],
  alternates: {
    canonical: 'https://crazy-learners.pages.dev/blog',
  },
  openGraph: {
    type: 'website',
    url: 'https://crazy-learners.pages.dev/blog',
    siteName: 'CrazyLearners',
    locale: 'en_IN',
    title: 'JEE, NEET & Class 9–12 Study Journal — CrazyLearners',
    description:
      'Long-form JEE Main, NEET UG, and Class 9–12 guides with structured data tables, FAQs, and NCERT-backed study plans.',
  },
};

export default function BlogPage() {
  const allPosts = getAllBlogPosts();

  // Only card fields go to the client — shipping 100+ full article bodies
  // as RSC props would bloat this page by megabytes.
  const posts = allPosts.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    date: p.date,
    readTime: p.readTime,
    category: p.category,
    tags: p.tags,
    featured: p.featured,
  }));

  const itemListJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'CrazyLearners Student Study Guides',
    description:
      '120+ practical guides on board exams, study habits, JEE Main, NEET, focus, memory and mindset for Class 9-12 students.',
    numberOfItems: allPosts.length,
    itemListElement: allPosts.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: p.title,
      url: `https://crazy-learners.pages.dev/blog/${p.slug}`,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListJsonLd) }}
      />
      <BlogClient posts={posts} />
    </>
  );
}
