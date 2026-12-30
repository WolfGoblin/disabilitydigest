import type { Metadata, Viewport } from 'next'
import './globals.css'
import { Header } from '@/components/Header'
import { Footer } from '@/components/Footer'
import { AccessibilityToolbar } from '@/components/AccessibilityToolbar'
import { SITE_TITLE, SITE_DESCRIPTION } from '@/lib/seo'

// Fallback for pages that don't set their own; see pageMetadata() in lib/seo.ts
export const metadata: Metadata = {
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
}

export const viewport: Viewport = {
  themeColor: '#1B2A6B',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 min-h-screen flex flex-col font-sans">
        <a href="#main-content" className="skip-to-content">
          Skip to main content
        </a>
        <AccessibilityToolbar />
        <Header />
        <main id="main-content" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-10">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  )
}
