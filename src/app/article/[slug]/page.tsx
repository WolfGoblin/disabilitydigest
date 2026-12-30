import React from 'react'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { db } from '@/lib/db'
import { getSiteUrl, absoluteUrl } from '@/lib/siteUrl'
import { SITE_NAME, defaultShareImage, publisherJsonLd } from '@/lib/seo'
import { CommentSection } from '@/components/CommentSection'
import { JsonLd } from '@/components/JsonLd'
import { Calendar, User, Tag, Share2, Facebook, Mail, Copy } from 'lucide-react'
import { XLogo, WhatsAppLogo } from '@/components/BrandIcons'

export const revalidate = 0

interface ArticlePageProps {
  params: { slug: string }
}

export async function generateMetadata({ params }: ArticlePageProps) {
  const article = await db.article.findUnique({
    where: { slug: params.slug },
    include: {
      author: { select: { name: true } },
      categories: { include: { category: true } },
    },
  })

  if (!article || article.status !== 'PUBLISHED') return { title: 'Article Not Found | Disability Digest' }

  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/article/${article.slug}`
  // Share thumbnail wins, then the featured image, then the site's logo picture
  const shareImage = article.shareImageUrl || article.featuredImageUrl
  const images = shareImage
    ? [{ url: absoluteUrl(shareImage, siteUrl), alt: article.shareImageUrl ? article.title : article.featuredImageAlt || article.title }]
    : [defaultShareImage(siteUrl)]

  return {
    title: `${article.title} | Disability Digest`,
    description: article.excerpt,
    alternates: {
      canonical: pageUrl,
      types: { 'application/rss+xml': `${siteUrl}/api/rss` },
    },
    openGraph: {
      type: 'article',
      url: pageUrl,
      siteName: SITE_NAME,
      locale: 'en_GB',
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.updatedAt.toISOString(),
      authors: [article.author.name],
      section: article.categories[0]?.category.name,
      images,
    },
    twitter: {
      card: 'summary_large_image',
      title: article.title,
      description: article.excerpt,
      images: images.map((i) => i.url),
    },
  }
}

export default async function ArticlePage({ params }: ArticlePageProps) {
  const article = await db.article.findUnique({
    where: { slug: params.slug },
    include: {
      author: { select: { id: true, name: true, email: true } },
      categories: { include: { category: true } },
      tags: { include: { tag: true } },
    },
  })

  if (!article || article.status !== 'PUBLISHED') {
    notFound()
  }

  const siteUrl = getSiteUrl()
  const pageUrl = `${siteUrl}/article/${article.slug}`
  const mainImage = article.featuredImageUrl || article.shareImageUrl
  const mainCategory = article.categories[0]?.category

  const publishedDate = article.publishedAt
    ? new Date(article.publishedAt).toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Draft'

  return (
    <article className="max-w-4xl mx-auto space-y-8">
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@graph': [
            {
              '@type': 'NewsArticle',
              headline: article.title,
              description: article.excerpt,
              image: [mainImage ? absoluteUrl(mainImage, siteUrl) : defaultShareImage(siteUrl).url],
              datePublished: article.publishedAt?.toISOString(),
              dateModified: article.updatedAt.toISOString(),
              author:
                article.author.name === 'Staff Reporter'
                  ? { '@type': 'Organization', name: SITE_NAME, url: siteUrl }
                  : { '@type': 'Person', name: article.author.name },
              publisher: publisherJsonLd(siteUrl),
              articleSection: mainCategory?.name,
              mainEntityOfPage: pageUrl,
              inLanguage: 'en',
            },
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                { name: 'Home', item: siteUrl },
                ...(mainCategory ? [{ name: mainCategory.name, item: `${siteUrl}/category/${mainCategory.slug}` }] : []),
                { name: article.title, item: pageUrl },
              ].map((crumb, i) => ({ '@type': 'ListItem', position: i + 1, ...crumb })),
            },
          ],
        }}
      />
      {/* Header Info */}
      <header className="space-y-4">
        {/* Categories */}
        <div className="flex flex-wrap items-center gap-2">
          {article.categories.map((c) => (
            <Link
              key={c.category.id}
              href={`/category/${c.category.slug}`}
              className="bg-brand-700 text-white font-bold text-xs uppercase px-3 py-1 rounded-md hover:bg-brand-800 transition"
            >
              {c.category.name}
            </Link>
          ))}
        </div>

        <h1 className="text-2xl md:text-4xl font-black text-slate-900 leading-tight">
          {article.title}
        </h1>

        <p className="text-slate-600 text-base md:text-lg font-medium leading-relaxed border-l-4 border-amber-400 pl-4 bg-slate-100/60 py-2 rounded-r-lg">
          {article.excerpt}
        </p>

        {/* Metadata bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-y border-slate-200 py-3 text-xs text-slate-600">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-semibold">
              <User className="w-4 h-4 text-brand-700" />
              <span>By {article.author.name}</span>
            </span>
            <span className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-brand-700" />
              <span>{publishedDate}</span>
            </span>
          </div>

          {/* Social Shares */}
          <div role="group" className="flex items-center gap-2" aria-label="Share article">
            <span className="font-bold text-slate-500 uppercase text-[10px]">Share:</span>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(`${article.title} ${pageUrl}`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 bg-[#128C7E] text-white rounded hover:bg-[#075E54] transition"
              aria-label="Share on WhatsApp (opens in a new tab)"
              title="Share on WhatsApp"
            >
              <WhatsAppLogo />
            </a>
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(pageUrl)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
              aria-label="Share on Facebook (opens in a new tab)"
              title="Share on Facebook"
            >
              <Facebook className="w-3.5 h-3.5" />
            </a>
            <a
              href={`https://x.com/intent/post?url=${encodeURIComponent(pageUrl)}&text=${encodeURIComponent(article.title)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 bg-black text-white rounded hover:bg-slate-800 transition"
              aria-label="Share on X (opens in a new tab)"
              title="Share on X"
            >
              <XLogo />
            </a>
            <a
              href={`mailto:?subject=${encodeURIComponent(article.title)}&body=${encodeURIComponent(`Check out this article on Disability Digest: ${pageUrl}`)}`}
              title="Share via email"
              className="p-1.5 bg-slate-700 text-white rounded hover:bg-slate-800 transition"
              aria-label="Share via email"
            >
              <Mail className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {article.featuredImageUrl && (
        <figure className="space-y-2">
          {/* Hover, keyboard focus or tap reveals the alt text visually; screen readers already get it from alt */}
          <div
            tabIndex={article.featuredImageAlt ? 0 : undefined}
            className="group relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 max-h-[450px] focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500"
          >
            <img
              src={article.featuredImageUrl}
              alt={article.featuredImageAlt || article.title}
              className="w-full h-full object-cover"
            />
            {article.featuredImageAlt && (
              <div
                aria-hidden="true"
                className="absolute inset-x-0 bottom-0 bg-slate-950/80 text-white text-sm leading-snug px-4 py-3 translate-y-full opacity-0 transition duration-200 group-hover:translate-y-0 group-hover:opacity-100 group-focus:translate-y-0 group-focus:opacity-100 motion-reduce:transition-none"
              >
                {article.featuredImageAlt}
              </div>
            )}
          </div>
          {article.featuredImageCaption && (
            <figcaption className="text-sm text-slate-600 text-center px-2 whitespace-pre-line">
              {article.featuredImageCaption}
            </figcaption>
          )}
        </figure>
      )}

      {/* Body Content */}
      <div
        className="prose prose-slate max-w-none prose-headings:font-bold prose-headings:text-slate-900 prose-p:text-slate-800 prose-p:leading-relaxed prose-p:text-base md:prose-p:text-lg"
        dangerouslySetInnerHTML={{ __html: article.body }}
      />

      {/* Tags */}
      {article.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-4">
          <span className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
            <Tag className="w-3.5 h-3.5" /> Tags:
          </span>
          {article.tags.map((t) => (
            <span key={t.tag.id} className="bg-slate-200 text-slate-800 text-xs px-2.5 py-0.5 rounded-full font-medium">
              #{t.tag.name}
            </span>
          ))}
        </div>
      )}

      {/* Comments Section */}
      <CommentSection articleId={article.id} />
    </article>
  )
}
