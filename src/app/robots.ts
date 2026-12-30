import type { MetadataRoute } from 'next'
import { getSiteUrl } from '@/lib/siteUrl'

export const dynamic = 'force-dynamic'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      // Uploaded pictures and the RSS feed live under /api, so they are let back in
      allow: ['/', '/api/uploads/', '/api/rss'],
      disallow: ['/admin', '/api/'],
    },
    sitemap: `${getSiteUrl()}/sitemap.xml`,
  }
}
