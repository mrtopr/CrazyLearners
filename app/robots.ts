import { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/', '/settings/', '/profile/', '/dashboard/'],
    },
    sitemap: 'https://crazy-learners.pages.dev/sitemap.xml',
  }
}
