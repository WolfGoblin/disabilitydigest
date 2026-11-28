import { headers } from 'next/headers'

/**
 * The public origin of the site (e.g. https://disabilitydigest.org), used for absolute URLs in link previews.
 * Social networks ignore relative image paths, so share images must be absolute.
 * Set SITE_URL in production; otherwise it is derived from the incoming request (works behind proxies/tunnels).
 */
export function getSiteUrl(): string {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/+$/, '')

  const h = headers()
  const host = h.get('x-forwarded-host') || h.get('host') || 'localhost:3000'
  const proto = h.get('x-forwarded-proto') || (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')
  return `${proto.split(',')[0].trim()}://${host.split(',')[0].trim()}`
}

/** Turns a stored image path (absolute or site-relative) into an absolute URL. */
export function absoluteUrl(pathOrUrl: string, siteUrl: string): string {
  try {
    return new URL(pathOrUrl, siteUrl + '/').toString()
  } catch {
    return pathOrUrl
  }
}
