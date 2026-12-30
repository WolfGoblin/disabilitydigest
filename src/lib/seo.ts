import type { Metadata } from 'next'
import { getSiteUrl } from './siteUrl'

export const SITE_NAME = 'Disability Digest'
export const SITE_TITLE = 'Disability Digest: Disability News & Rights in Zimbabwe and Africa'
export const SITE_DESCRIPTION =
  'Independent news, rights advocacy, service directories, and community stories covering disability across Zimbabwe and Africa.'

/** The branded logo picture shown when a page without its own picture is shared. */
export function defaultShareImage(siteUrl: string) {
  return {
    url: `${siteUrl}/share-image.png`,
    width: 1200,
    height: 630,
    alt: 'Disability Digest logo',
  }
}

/** Title, description, canonical address and link preview for an ordinary page. */
export function pageMetadata({
  title,
  description = SITE_DESCRIPTION,
  path,
}: {
  title?: string
  description?: string
  path: string
}): Metadata {
  const siteUrl = getSiteUrl()
  const url = path === '/' ? siteUrl : `${siteUrl}${path}`
  const image = defaultShareImage(siteUrl)

  return {
    title: title ? `${title} | ${SITE_NAME}` : SITE_TITLE,
    description,
    alternates: {
      canonical: url,
      types: { 'application/rss+xml': `${siteUrl}/api/rss` },
    },
    openGraph: {
      type: 'website',
      url,
      siteName: SITE_NAME,
      locale: 'en_GB',
      title: title ?? SITE_TITLE,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: title ?? SITE_TITLE,
      description,
      images: [image.url],
    },
  }
}

/** The publisher, as described to search engines (schema.org). */
export function publisherJsonLd(siteUrl: string) {
  return {
    '@type': 'NewsMediaOrganization',
    '@id': `${siteUrl}/#organization`,
    name: SITE_NAME,
    url: siteUrl,
    logo: { '@type': 'ImageObject', url: `${siteUrl}/logo.png`, width: 1024, height: 364 },
  }
}
