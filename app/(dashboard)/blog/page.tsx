import type { Metadata } from 'next';
import { getAllBlogPosts } from '@/lib/blog-store';
import BlogClient from './BlogClient';

export const metadata: Metadata = {
  title: 'JEE, NEET & Class 9–12 Study Journal | Formulas, Roadmaps & Weightage Guides',
  description:
    'Long-form JEE Main, JEE Advanced, NEET UG, and CBSE Class 9–12 preparation guides: chapter weightage tables, physics formulas, organic named reactions, and NTA CBT strategies.',
  keywords: [
    'JEE Main study strategy',
    'NEET UG NCERT preparation',
    'JEE Physics formulas',
    'Organic Chemistry named reactions',
    'CBSE Class 10 95 percent tips',
  ],
  alternates: {
    canonical: 'https://crazylearners.in/blog',
  },
  openGraph: {
    type: 'website',
    url: 'https://crazylearners.in/blog',
    siteName: 'CrazyLearners',
    locale: 'en_IN',
    title: 'JEE, NEET & Class 9–12 Study Journal — CrazyLearners',
    description:
      'Long-form JEE Main, NEET UG, and Class 9–12 guides with structured data tables, FAQs, and NCERT-backed study plans.',
  },
};

export default function BlogPage() {
  const posts = getAllBlogPosts();
  return <BlogClient posts={posts} />;
}
