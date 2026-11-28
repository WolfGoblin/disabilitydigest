'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { AlertCircle } from 'lucide-react'
import ArticleForm, { type ArticleFormValues } from '@/components/ArticleForm'

export default function EditArticlePage({ params }: { params: { id: string } }) {
  const [initial, setInitial] = useState<ArticleFormValues | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch(`/api/articles/${params.id}`)
      .then(async (res) => {
        const data = await res.json()
        if (!res.ok || !data.article) throw new Error(data.error || 'Article not found')
        const a = data.article
        setInitial({
          id: a.id,
          title: a.title ?? '',
          excerpt: a.excerpt ?? '',
          body: a.body ?? '',
          featuredImageUrl: a.featuredImageUrl ?? '',
          featuredImageAlt: a.featuredImageAlt ?? '',
          featuredImageCaption: a.featuredImageCaption ?? '',
          shareImageUrl: a.shareImageUrl ?? '',
          status: a.status ?? 'DRAFT',
          categoryId: a.categories?.[0]?.categoryId ?? '',
        })
      })
      .catch((err) => setError(err.message || 'Could not load article'))
  }, [params.id])

  if (error) {
    return (
      <div className="space-y-4">
        <div role="alert" className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs font-semibold text-rose-800 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
        <Link href="/admin/articles" className="text-xs font-bold text-brand-700 hover:underline">
          Back to all articles
        </Link>
      </div>
    )
  }

  if (!initial) {
    return <div className="text-center py-8 text-xs text-slate-500">Loading article...</div>
  }

  return <ArticleForm mode="edit" initial={initial} />
}
