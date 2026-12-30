/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  // Keep sign-in, search results and the admin area out of search engines
  async headers() {
    return ['/login', '/register', '/search', '/admin/:path*'].map((source) => ({
      source,
      headers: [{ key: 'X-Robots-Tag', value: 'noindex' }],
    }))
  },
}

module.exports = nextConfig
