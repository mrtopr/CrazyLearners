import type { MetadataRoute } from 'next';
import { getAllBlogPosts } from '@/lib/blog-store';
import { getAllExamCorners } from '@/lib/exams';
import {
  getAllPublishedChapterUrls,
  getStaticTrackParams,
  getStaticTrackSubjectParams,
} from '@/lib/chapter-notes';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://crazy-learners.pages.dev';

  const staticRoutes = [
    '',
    '/notes',
    '/ncert',
    '/pyqs',
    '/cbt',
    '/library',
    '/planner',
    '/exams',
    '/flashcards',
    '/premium',
    '/doubts',
    '/blog',
    '/announcements',
    '/youtube',
    '/telegram',
    '/discussion',
    '/terms',
    '/privacy',
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '/announcements' || route === '/blog' || route === '/notes' ? 'daily' : 'weekly',
    priority: route === '' || route === '/notes' ? 1 : 0.8,
  }));

  const trackEntries: MetadataRoute.Sitemap = getStaticTrackParams().map((t) => ({
    url: `${baseUrl}/notes/${t.track}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const subjectEntries: MetadataRoute.Sitemap = getStaticTrackSubjectParams().map((s) => ({
    url: `${baseUrl}/notes/${s.track}/${s.subject}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  const chapterEntries: MetadataRoute.Sitemap = getAllPublishedChapterUrls().map((ch) => ({
    url: `${baseUrl}${ch.url}`,
    lastModified: new Date(),
    changeFrequency: 'monthly',
    priority: 0.8,
  }));

  const blogEntries: MetadataRoute.Sitemap = getAllBlogPosts().map((post) => ({
    url: `${baseUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  const examEntries: MetadataRoute.Sitemap = getAllExamCorners().map((exam) => ({
    url: `${baseUrl}/exams/${exam.slug}`,
    lastModified: new Date(),
    changeFrequency: 'weekly',
    priority: 0.85,
  }));

  return [...staticEntries, ...trackEntries, ...subjectEntries, ...chapterEntries, ...blogEntries, ...examEntries];
}
