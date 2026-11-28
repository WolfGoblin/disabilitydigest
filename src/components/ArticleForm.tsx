'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Send, Save, Image as ImageIcon, Share2, AlertCircle } from 'lucide-react'
import RichTextEditor from '@/components/RichTextEditor'
import ImagePicker from '@/components/ImagePicker'

export interface ArticleFormValues {
  id?: string
  title: string
  excerpt: string
  body: string
  featuredImageUrl: string
  featuredImageAlt: string
  featuredImageCaption: string
  shareImageUrl: string
  status: string
  categoryId: string
}

interface ArticleFormProps {
  mode: 'create' | 'edit'
  initial?: ArticleFormValues
}

export default function ArticleForm({ mode, initial }: ArticleFormProps) {
  const router = useRouter()
  const isEdit = mode === 'edit'
  const [categories, setCategories] = useState<any[]>([])

  const [title, setTitle] = useState(initial?.title ?? '')
  const [excerpt, setExcerpt] = useState(initial?.excerpt ?? '')
  const [content, setContent] = useState(initial?.body ?? '')
  const [featuredImageUrl, setFeaturedImageUrl] = useState(initial?.featuredImageUrl ?? '')
  const [featuredImageAlt, setFeaturedImageAlt] = useState(initial?.featuredImageAlt ?? '')
  const [featuredImageCaption, setFeaturedImageCaption] = useState(initial?.featuredImageCaption ?? '')
  const [shareImageUrl, setShareImageUrl] = useState(initial?.shareImageUrl ?? '')
  const [selectedCategory, setSelectedCategory] = useState(initial?.categoryId ?? '')
  const [status, setStatus] = useState(initial?.status ?? 'PUBLISHED')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [uploadsInProgress, setUploadsInProgress] = useState(0)
  const [error, setError] = useState('')

  const trackUpload = (uploading: boolean) => setUploadsInProgress((n) => Math.max(0, n + (uploading ? 1 : -1)))

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) {
          setCategories(data.categories)
          setSelectedCategory((current) => current || data.categories[0]?.id || '')
        }
      })
      .catch(() => {})
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title || !content) {
      setError('Title and content are required')
      return
    }

    if (featuredImageUrl && !featuredImageAlt.trim()) {
      setError('WCAG compliance requires ALT text description for featured images')
      return
    }

    setIsSubmitting(true)
    setError('')

    try {
      const res = await fetch(isEdit ? `/api/articles/${initial?.id}` : '/api/articles', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          excerpt,
          content,
          featuredImageUrl,
          featuredImageAlt,
          featuredImageCaption,
          shareImageUrl,
          status,
          categoryIds: selectedCategory ? [selectedCategory] : [],
        }),
      })

      const data = await res.json()
      if (res.ok) {
        router.push('/admin/articles')
        router.refresh()
      } else {
        setError(data.error || (isEdit ? 'Failed to save changes' : 'Failed to create article'))
      }
    } catch (err) {
      setError('Connection error')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-2xl font-black text-slate-900">{isEdit ? 'Edit Article' : 'Create & Publish Article'}</h1>
        <p className="text-xs text-slate-500">
          {isEdit
            ? 'Update the story. The web address and original publish date stay the same.'
            : 'Publish news, policy updates, or community stories'}
        </p>
      </div>

      {error && (
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label htmlFor="article-title" className="block text-xs font-bold text-slate-700 mb-1">
            Article Title *
          </label>
          <input
            id="article-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
            placeholder="e.g. Zimbabwe Passes Updated Public Building Accessibility Standards"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="article-category" className="block text-xs font-bold text-slate-700 mb-1">
              Primary Category
            </label>
            <select
              id="article-category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="article-status" className="block text-xs font-bold text-slate-700 mb-1">
              Publishing Status
            </label>
            <select
              id="article-status"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
            >
              <option value="PUBLISHED">{isEdit ? 'Published (visible to readers)' : 'Published Immediately'}</option>
              <option value="DRAFT">{isEdit ? 'Draft (hidden from readers)' : 'Save as Draft'}</option>
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="article-excerpt" className="block text-xs font-bold text-slate-700 mb-1">
            Short Excerpt / Summary
          </label>
          <textarea
            id="article-excerpt"
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
            placeholder="Brief 1-2 sentence summary for search, homepage previews and shared links..."
          />
        </div>

        {/* Featured image, alt text and caption */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-brand-700" />
            <span>Featured Image & WCAG Accessibility Alt Text</span>
          </span>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <ImagePicker
              id="featured-image"
              label="featured image"
              value={featuredImageUrl}
              onChange={setFeaturedImageUrl}
              previewAlt={featuredImageAlt}
              onUploadingChange={trackUpload}
            />
            <div>
              <label htmlFor="featured-image-alt" className="block text-[11px] font-medium text-slate-600 mb-1">
                Image Alt Text (Required for WCAG 2.1 AA)
              </label>
              <textarea
                id="featured-image-alt"
                rows={3}
                value={featuredImageAlt}
                onChange={(e) => setFeaturedImageAlt(e.target.value)}
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                placeholder="Describe what the image shows for screen reader users, e.g. 'A wheelchair user entering a building via a new ramp'"
              />
              <p className="text-[11px] text-slate-500 mt-1">Readers also see this when they hover over the image.</p>
            </div>
          </div>

          <div>
            <label htmlFor="featured-image-caption" className="block text-[11px] font-medium text-slate-600 mb-1">
              Photo Caption (optional, shown under the picture)
            </label>
            <input
              id="featured-image-caption"
              type="text"
              maxLength={300}
              value={featuredImageCaption}
              onChange={(e) => setFeaturedImageCaption(e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              placeholder="e.g. Delegates at the 2026 Harare Disability Rights Summit. Photo: Tinashe Chigumba"
            />
          </div>
        </div>

        {/* Social sharing thumbnail */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div>
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-brand-700" />
              <span>Share Thumbnail (optional)</span>
            </span>
            <p className="text-[11px] text-slate-500 mt-1">
              The picture shown when this article&apos;s link is shared on WhatsApp, Facebook, X or LinkedIn. If you leave it
              empty, the featured image is used. Best size: 1200 × 630 pixels (landscape).
            </p>
          </div>
          <div className="max-w-md">
            <ImagePicker
              id="share-image"
              label="share thumbnail"
              value={shareImageUrl}
              onChange={setShareImageUrl}
              boxClassName="aspect-[1200/630]"
              onUploadingChange={trackUpload}
            />
          </div>
        </div>

        <div>
          <span className="block text-xs font-bold text-slate-700 mb-1">Article Body *</span>
          <p className="text-[11px] text-slate-500 mb-2">
            Use the toolbar for headings, bullet points, numbered lists and images. Tip: typing &quot;- &quot; starts bullet points and
            &quot;1. &quot; starts a numbered list.
          </p>
          <RichTextEditor value={content} onChange={setContent} label="Article body" placeholder="Start writing your article here..." />
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-slate-100">
          <button
            type="button"
            onClick={() => router.back()}
            className="px-4 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-xl"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting || uploadsInProgress > 0}
            className="px-6 py-2.5 bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 transition disabled:opacity-50"
          >
            {isEdit ? <Save className="w-4 h-4" /> : <Send className="w-4 h-4" />}
            <span>{isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Save & Publish'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
