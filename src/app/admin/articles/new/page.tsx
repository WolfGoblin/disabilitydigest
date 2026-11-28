'use client'

import React, { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { Send, Image as ImageIcon, AlertCircle, Upload, Link as LinkIcon, X, Loader2 } from 'lucide-react'
import RichTextEditor from '@/components/RichTextEditor'

const MAX_IMAGE_MB = 5

export default function NewArticlePage() {
  const router = useRouter()
  const [categories, setCategories] = useState<any[]>([])

  const [title, setTitle] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [content, setContent] = useState('')
  const [featuredImageUrl, setFeaturedImageUrl] = useState('')
  const [featuredImageAlt, setFeaturedImageAlt] = useState('')
  const [featuredImageCaption, setFeaturedImageCaption] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [status, setStatus] = useState('PUBLISHED')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload')
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please choose an image file (JPG, PNG, GIF or WebP)')
      return
    }
    if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
      setError(`Image is too large. Maximum size is ${MAX_IMAGE_MB} MB.`)
      return
    }

    setIsUploading(true)
    setError('')
    try {
      const formData = new FormData()
      formData.append('file', file)
      const res = await fetch('/api/media/upload', { method: 'POST', body: formData })
      const data = await res.json()
      if (res.ok) {
        setFeaturedImageUrl(data.url)
      } else {
        setError(data.error || 'Image upload failed')
      }
    } catch {
      setError('Connection error while uploading image')
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const switchImageMode = (mode: 'upload' | 'url') => {
    if (mode === imageMode) return
    setImageMode(mode)
    setFeaturedImageUrl('')
  }

  useEffect(() => {
    fetch('/api/categories')
      .then((res) => res.json())
      .then((data) => {
        if (data.categories) {
          setCategories(data.categories)
          if (data.categories.length > 0) {
            setSelectedCategory(data.categories[0].id)
          }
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
      const res = await fetch('/api/articles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          excerpt,
          content,
          featuredImageUrl,
          featuredImageAlt,
          featuredImageCaption,
          status,
          categoryIds: selectedCategory ? [selectedCategory] : [],
        }),
      })

      const data = await res.json()
      if (res.ok) {
        router.push('/admin/articles')
      } else {
        setError(data.error || 'Failed to create article')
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
        <h1 className="text-2xl font-black text-slate-900">Create & Publish Article</h1>
        <p className="text-xs text-slate-500">Publish news, policy updates, or community stories</p>
      </div>

      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Article Title *</label>
          <input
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Category</label>
            <select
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
            <label className="block text-xs font-bold text-slate-700 mb-1">Publishing Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:ring-2 focus:ring-brand-700"
            >
              <option value="PUBLISHED">Published Immediately</option>
              <option value="DRAFT">Save as Draft</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Short Excerpt / Summary</label>
          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-700"
            placeholder="Brief 1-2 sentence summary for search and homepage previews..."
          />
        </div>

        {/* Featured Image URL & ALT text */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <ImageIcon className="w-4 h-4 text-brand-700" />
            <span>Featured Image & WCAG Accessibility Alt Text</span>
          </span>

          {/* Upload / URL switch */}
          <div role="group" aria-label="How to add the featured image" className="inline-flex p-1 bg-slate-200 rounded-lg gap-1">
            <button
              type="button"
              aria-pressed={imageMode === 'upload'}
              onClick={() => switchImageMode('upload')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition ${
                imageMode === 'upload' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Upload image
            </button>
            <button
              type="button"
              aria-pressed={imageMode === 'url'}
              onClick={() => switchImageMode('url')}
              className={`px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition ${
                imageMode === 'url' ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LinkIcon className="w-3.5 h-3.5" /> Use image URL
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              {featuredImageUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-white">
                  <img
                    src={featuredImageUrl}
                    alt={featuredImageAlt || 'Featured image preview'}
                    className="w-full h-44 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFeaturedImageUrl('')}
                    aria-label="Remove featured image"
                    className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow text-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : imageMode === 'upload' ? (
                <>
                  <input
                    ref={fileInputRef}
                    id="featured-image-file"
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0]
                      if (file) uploadImage(file)
                    }}
                  />
                  <label
                    htmlFor="featured-image-file"
                    onDragOver={(e) => {
                      e.preventDefault()
                      setIsDragging(true)
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault()
                      setIsDragging(false)
                      const file = e.dataTransfer.files?.[0]
                      if (file) uploadImage(file)
                    }}
                    className={`h-44 flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg cursor-pointer text-center px-4 transition ${
                      isDragging ? 'border-brand-700 bg-brand-50' : 'border-slate-300 bg-white hover:border-brand-500 hover:bg-slate-50'
                    }`}
                  >
                    {isUploading ? (
                      <>
                        <Loader2 className="w-6 h-6 text-brand-700 animate-spin" />
                        <span className="text-xs font-semibold text-slate-700">Uploading...</span>
                      </>
                    ) : (
                      <>
                        <Upload className="w-6 h-6 text-brand-700" />
                        <span className="text-xs font-bold text-slate-800">Click to choose an image, or drag it here</span>
                        <span className="text-[11px] text-slate-500">JPG, PNG, GIF or WebP, up to {MAX_IMAGE_MB} MB</span>
                      </>
                    )}
                  </label>
                </>
              ) : (
                <div>
                  <label htmlFor="featured-image-url" className="block text-[11px] font-medium text-slate-600 mb-1">
                    Image URL
                  </label>
                  <input
                    id="featured-image-url"
                    type="url"
                    value={featuredImageUrl}
                    onChange={(e) => setFeaturedImageUrl(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
                    placeholder="https://images.unsplash.com/photo-..."
                  />
                </div>
              )}
            </div>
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

        <div>
          <span id="article-body-label" className="block text-xs font-bold text-slate-700 mb-1">
            Article Body *
          </span>
          <p className="text-[11px] text-slate-500 mb-2">
            Use the toolbar for headings, bullet points and numbered lists. Tip: typing &quot;- &quot; starts bullet points and &quot;1. &quot; starts a numbered list.
          </p>
          <RichTextEditor
            value={content}
            onChange={setContent}
            label="Article body"
            placeholder="Start writing your article here..."
          />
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
            disabled={isSubmitting || isUploading}
            className="px-6 py-2.5 bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs rounded-xl shadow flex items-center gap-2 transition disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>{isSubmitting ? 'Saving...' : 'Save & Publish'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
