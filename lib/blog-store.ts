import fs from 'fs';
import path from 'path';
import { BLOG_POSTS, BlogPost } from './catalog';

export interface BlogFAQ {
  question: string;
  answer: string;
}

export interface ExtendedBlogPost extends BlogPost {
  faqs?: BlogFAQ[];
  sourceTrend?: string;
}

export function getGeneratedBlogPosts(): ExtendedBlogPost[] {
  try {
    const filePath = path.join(process.cwd(), 'db', 'generated-blogs.json');
    if (!fs.existsSync(filePath)) return [];
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ExtendedBlogPost[]) : [];
  } catch {
    return [];
  }
}

export function getAllBlogPosts(): ExtendedBlogPost[] {
  const generated = getGeneratedBlogPosts();
  const seen = new Set<string>();
  const combined: ExtendedBlogPost[] = [];

  for (const post of [...generated, ...BLOG_POSTS]) {
    if (!post?.slug || seen.has(post.slug)) continue;
    seen.add(post.slug);
    combined.push(post);
  }

  return combined.sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBlogPostBySlug(slug: string): ExtendedBlogPost | undefined {
  return getAllBlogPosts().find((p) => p.slug === slug);
}
