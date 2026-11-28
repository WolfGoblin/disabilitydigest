'use client'

import React, { useState, useRef } from 'react'
import { useEditor, useEditorState, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { uploadImageFile, MAX_IMAGE_MB, ACCEPTED_IMAGE_TYPES } from '@/lib/uploadClient'
import {
  ImagePlus,
  Upload,
  X,
  Loader2,
  AlertCircle,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Link as LinkIcon,
  Unlink,
  Minus,
  Undo2,
  Redo2,
  Heading2,
  Heading3,
  Pilcrow,
} from 'lucide-react'

interface RichTextEditorProps {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  label?: string
}

export default function RichTextEditor({ value, onChange, placeholder, label = 'Article body' }: RichTextEditorProps) {
  const editor = useEditor({
    // Next.js renders on the server first; delay the editor to avoid hydration mismatches
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: 'https' },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: { class: 'rounded-xl mx-auto' },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'prose prose-slate max-w-none min-h-[320px] p-4 focus:outline-none prose-p:my-2 prose-headings:mt-4 prose-headings:mb-2',
        role: 'textbox',
        'aria-multiline': 'true',
        'aria-label': label,
      },
    },
    onUpdate: ({ editor }) => {
      onChange(editor.isEmpty ? '' : editor.getHTML())
    },
  })

  return (
    <div className="bg-white border border-slate-300 rounded-xl overflow-hidden focus-within:ring-2 focus-within:ring-brand-700">
      {editor && <Toolbar editor={editor} />}
      <div className="relative">
        {editor?.isEmpty && placeholder && (
          <p className="absolute top-4 left-4 text-slate-400 text-base pointer-events-none select-none" aria-hidden="true">
            {placeholder}
          </p>
        )}
        <EditorContent editor={editor} />
        {!editor && <div className="min-h-[320px] p-4 text-sm text-slate-400">Loading editor...</div>}
      </div>
    </div>
  )
}

function Toolbar({ editor }: { editor: Editor }) {
  const [showImagePanel, setShowImagePanel] = useState(false)
  const state = useEditorState({
    editor,
    selector: ({ editor }) => ({
      paragraph: editor.isActive('paragraph'),
      h2: editor.isActive('heading', { level: 2 }),
      h3: editor.isActive('heading', { level: 3 }),
      bold: editor.isActive('bold'),
      italic: editor.isActive('italic'),
      underline: editor.isActive('underline'),
      bulletList: editor.isActive('bulletList'),
      orderedList: editor.isActive('orderedList'),
      blockquote: editor.isActive('blockquote'),
      link: editor.isActive('link'),
      canUndo: editor.can().undo(),
      canRedo: editor.can().redo(),
    }),
  })

  const setLink = () => {
    const previous = editor.getAttributes('link').href as string | undefined
    const url = window.prompt('Link address (e.g. https://example.org)', previous || 'https://')
    if (url === null) return
    if (url.trim() === '' || url.trim() === 'https://') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url.trim() }).run()
  }

  return (
    <>
    <div
      role="toolbar"
      aria-label="Text formatting"
      className="flex flex-wrap items-center gap-1 p-2 border-b border-slate-200 bg-slate-50"
    >
      <ToolButton label="Normal paragraph" active={state.paragraph} onClick={() => editor.chain().focus().setParagraph().run()}>
        <Pilcrow className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Heading" active={state.h2} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}>
        <Heading2 className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Sub-heading" active={state.h3} onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}>
        <Heading3 className="w-4 h-4" />
      </ToolButton>

      <Divider />

      <ToolButton label="Bold (Ctrl+B)" active={state.bold} onClick={() => editor.chain().focus().toggleBold().run()}>
        <Bold className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Italic (Ctrl+I)" active={state.italic} onClick={() => editor.chain().focus().toggleItalic().run()}>
        <Italic className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Underline (Ctrl+U)" active={state.underline} onClick={() => editor.chain().focus().toggleUnderline().run()}>
        <Underline className="w-4 h-4" />
      </ToolButton>

      <Divider />

      <ToolButton label="Bullet points" active={state.bulletList} onClick={() => editor.chain().focus().toggleBulletList().run()}>
        <List className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Numbered list" active={state.orderedList} onClick={() => editor.chain().focus().toggleOrderedList().run()}>
        <ListOrdered className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Quote" active={state.blockquote} onClick={() => editor.chain().focus().toggleBlockquote().run()}>
        <Quote className="w-4 h-4" />
      </ToolButton>
      <ToolButton label="Divider line" onClick={() => editor.chain().focus().setHorizontalRule().run()}>
        <Minus className="w-4 h-4" />
      </ToolButton>

      <Divider />

      <ToolButton label={state.link ? 'Edit link' : 'Add link'} active={state.link} onClick={setLink}>
        <LinkIcon className="w-4 h-4" />
      </ToolButton>
      {state.link && (
        <ToolButton label="Remove link" onClick={() => editor.chain().focus().extendMarkRange('link').unsetLink().run()}>
          <Unlink className="w-4 h-4" />
        </ToolButton>
      )}
      <ToolButton label="Insert image" active={showImagePanel} onClick={() => setShowImagePanel((v) => !v)}>
        <ImagePlus className="w-4 h-4" />
      </ToolButton>

      <div className="ml-auto flex gap-1">
        <ToolButton label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 className="w-4 h-4" />
        </ToolButton>
        <ToolButton label="Redo (Ctrl+Y)" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 className="w-4 h-4" />
        </ToolButton>
      </div>
    </div>
    {showImagePanel && (
      <InsertImagePanel
        onInsert={(src, alt) => {
          editor.chain().focus().setImage({ src, alt }).run()
          // Put the cursor on the line after the image so the writer can keep typing
          const after = editor.state.selection.to
          const next = editor.state.doc.resolve(after).nodeAfter
          if (next?.isTextblock) {
            editor.chain().focus().setTextSelection(after + 1).run()
          } else {
            editor.chain().focus().insertContentAt(after, { type: 'paragraph' }).setTextSelection(after + 1).run()
          }
          setShowImagePanel(false)
        }}
        onCancel={() => {
          setShowImagePanel(false)
          editor.commands.focus()
        }}
      />
    )}
    </>
  )
}

function InsertImagePanel({ onInsert, onCancel }: { onInsert: (src: string, alt: string) => void; onCancel: () => void }) {
  const [mode, setMode] = useState<'upload' | 'url'>('upload')
  const [src, setSrc] = useState('')
  const [alt, setAlt] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFile = async (file: File) => {
    setIsUploading(true)
    setError('')
    try {
      setSrc(await uploadImageFile(file))
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsUploading(false)
      if (fileInputRef.current) fileInputRef.current.value = ''
    }
  }

  const insert = () => {
    const url = src.trim()
    if (!url) {
      setError(mode === 'upload' ? 'Please upload an image first' : 'Please enter the image URL')
      return
    }
    if (mode === 'url' && !/^https?:\/\//i.test(url)) {
      setError('Image URL must start with http:// or https://')
      return
    }
    if (!alt.trim()) {
      setError('Alt text is required so screen reader users know what the image shows')
      return
    }
    onInsert(url, alt.trim())
  }

  // This panel sits inside the article <form>: stop Enter from submitting the whole article
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') {
      e.preventDefault()
      insert()
    }
    if (e.key === 'Escape') onCancel()
  }

  const tabClass = (active: boolean) =>
    `px-3 py-1.5 rounded-md text-xs font-bold transition ${active ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'}`

  return (
    <div
      role="group"
      aria-label="Insert image into article"
      onKeyDown={onKeyDown}
      className="p-3 border-b border-slate-200 bg-brand-50/60 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex p-1 bg-slate-200 rounded-lg gap-1">
          <button type="button" aria-pressed={mode === 'upload'} className={tabClass(mode === 'upload')} onClick={() => { setMode('upload'); setSrc(''); setError('') }}>
            Upload image
          </button>
          <button type="button" aria-pressed={mode === 'url'} className={tabClass(mode === 'url')} onClick={() => { setMode('url'); setSrc(''); setError('') }}>
            Use image URL
          </button>
        </div>
        <button type="button" onClick={onCancel} aria-label="Close insert image panel" className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-200">
          <X className="w-4 h-4" />
        </button>
      </div>

      {error && (
        <p role="alert" className="text-xs font-semibold text-rose-800 flex items-center gap-1.5">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          {mode === 'upload' && src ? (
            <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-white">
              <img src={src} alt="" className="w-full h-32 object-cover" />
              <button type="button" onClick={() => setSrc('')} aria-label="Remove uploaded image" className="absolute top-2 right-2 p-1 bg-white/90 rounded-full shadow">
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : mode === 'upload' ? (
            <>
              <input
                ref={fileInputRef}
                id="editor-image-file"
                type="file"
                accept={ACCEPTED_IMAGE_TYPES}
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0]
                  if (file) handleFile(file)
                }}
              />
              <label
                htmlFor="editor-image-file"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  const file = e.dataTransfer.files?.[0]
                  if (file) handleFile(file)
                }}
                className="h-32 flex flex-col items-center justify-center gap-1.5 border-2 border-dashed border-slate-300 rounded-lg bg-white hover:border-brand-500 cursor-pointer text-center px-3"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 text-brand-700 animate-spin" />
                    <span className="text-xs font-semibold text-slate-700">Uploading...</span>
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5 text-brand-700" />
                    <span className="text-xs font-bold text-slate-800">Click to choose, or drag an image here</span>
                    <span className="text-[11px] text-slate-500">JPG, PNG, GIF or WebP, up to {MAX_IMAGE_MB} MB</span>
                  </>
                )}
              </label>
            </>
          ) : (
            <div>
              <label htmlFor="editor-image-url" className="block text-[11px] font-medium text-slate-600 mb-1">Image URL</label>
              <input
                id="editor-image-url"
                type="text"
                inputMode="url"
                value={src}
                onChange={(e) => setSrc(e.target.value)}
                placeholder="https://..."
                className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
              />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="editor-image-alt" className="block text-[11px] font-medium text-slate-600 mb-1">
            Alt text (required)
          </label>
          <input
            id="editor-image-alt"
            type="text"
            value={alt}
            onChange={(e) => setAlt(e.target.value)}
            placeholder="Describe what the image shows..."
            className="w-full p-2.5 bg-white border border-slate-300 rounded-lg text-xs"
          />
          <p className="text-[11px] text-slate-500 mt-1">The image goes where your cursor is in the article.</p>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs rounded-lg">
          Cancel
        </button>
        <button
          type="button"
          onClick={insert}
          disabled={isUploading}
          className="px-4 py-2 bg-brand-700 hover:bg-brand-800 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 disabled:opacity-50"
        >
          <ImagePlus className="w-4 h-4" /> Insert image
        </button>
      </div>
    </div>
  )
}

function ToolButton({
  label,
  active,
  disabled,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active === undefined ? undefined : active}
      disabled={disabled}
      onClick={onClick}
      className={`p-2 rounded-lg transition focus:outline-none focus:ring-2 focus:ring-brand-700 disabled:opacity-30 disabled:cursor-not-allowed ${
        active ? 'bg-brand-700 text-white' : 'text-slate-700 hover:bg-slate-200'
      }`}
    >
      {children}
    </button>
  )
}

function Divider() {
  return <span className="w-px h-6 bg-slate-300 mx-1" aria-hidden="true" />
}
