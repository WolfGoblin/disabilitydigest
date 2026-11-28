'use client'

import React, { useState, useRef } from 'react'
import { Upload, Link as LinkIcon, X, Loader2, AlertCircle } from 'lucide-react'
import { uploadImageFile, MAX_IMAGE_MB, ACCEPTED_IMAGE_TYPES } from '@/lib/uploadClient'

interface ImagePickerProps {
  /** Unique prefix for element ids on the page */
  id: string
  /** What the picker is for, used in accessible labels (e.g. "featured image") */
  label: string
  value: string
  onChange: (url: string) => void
  previewAlt?: string
  /** Tailwind classes for the preview / drop zone box, e.g. a fixed height or aspect ratio */
  boxClassName?: string
  onUploadingChange?: (uploading: boolean) => void
}

export default function ImagePicker({
  id,
  label,
  value,
  onChange,
  previewAlt,
  boxClassName = 'h-44',
  onUploadingChange,
}: ImagePickerProps) {
  const [mode, setMode] = useState<'upload' | 'url'>(value && !value.startsWith('/api/uploads/') ? 'url' : 'upload')
  const [isUploading, setIsUploading] = useState(false)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const setUploading = (v: boolean) => {
    setIsUploading(v)
    onUploadingChange?.(v)
  }

  const handleFile = async (file: File) => {
    setUploading(true)
    setError('')
    try {
      onChange(await uploadImageFile(file))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const switchMode = (next: 'upload' | 'url') => {
    if (next === mode) return
    setMode(next)
    setError('')
    onChange('')
  }

  const preview = (
    <div className={`relative rounded-lg overflow-hidden border border-slate-300 bg-white ${boxClassName}`}>
      <img src={value} alt={previewAlt || `${label} preview`} className="w-full h-full object-cover" />
      <button
        type="button"
        onClick={() => onChange('')}
        aria-label={`Remove ${label}`}
        className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow text-slate-800"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  )

  const tabClass = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-bold flex items-center gap-1.5 transition ${
      active ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
    }`

  return (
    <div className="space-y-2">
      <div role="group" aria-label={`How to add the ${label}`} className="inline-flex p-1 bg-slate-200 rounded-lg gap-1">
        <button type="button" aria-pressed={mode === 'upload'} onClick={() => switchMode('upload')} className={tabClass(mode === 'upload')}>
          <Upload className="w-3.5 h-3.5" /> Upload image
        </button>
        <button type="button" aria-pressed={mode === 'url'} onClick={() => switchMode('url')} className={tabClass(mode === 'url')}>
          <LinkIcon className="w-3.5 h-3.5" /> Use image URL
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-semibold text-rose-800 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </p>
      )}

      {mode === 'upload' && value ? (
        preview
      ) : mode === 'upload' ? (
        <>
          <input
            ref={fileInputRef}
            id={`${id}-file`}
            type="file"
            accept={ACCEPTED_IMAGE_TYPES}
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0]
              if (file) handleFile(file)
            }}
          />
          <label
            htmlFor={`${id}-file`}
            onDragOver={(e) => {
              e.preventDefault()
              setIsDragging(true)
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={(e) => {
              e.preventDefault()
              setIsDragging(false)
              const file = e.dataTransfer.files?.[0]
              if (file) handleFile(file)
            }}
            className={`flex flex-col items-center justify-center gap-2 border-2 border-dashed rounded-lg cursor-pointer text-center px-4 transition ${boxClassName} ${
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
        <div className="space-y-2">
          <div>
            <label htmlFor={`${id}-url`} className="block text-[11px] font-medium text-slate-600 mb-1">
              Image URL
            </label>
            <input
              id={`${id}-url`}
              type="url"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              placeholder="https://..."
            />
          </div>
          {/^https?:\/\/\S+\.\S+/i.test(value) && preview}
        </div>
      )}
    </div>
  )
}
