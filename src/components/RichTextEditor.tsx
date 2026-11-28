'use client'

import React from 'react'
import { useEditor, useEditorState, EditorContent, type Editor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import {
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

      <div className="ml-auto flex gap-1">
        <ToolButton label="Undo (Ctrl+Z)" disabled={!state.canUndo} onClick={() => editor.chain().focus().undo().run()}>
          <Undo2 className="w-4 h-4" />
        </ToolButton>
        <ToolButton label="Redo (Ctrl+Y)" disabled={!state.canRedo} onClick={() => editor.chain().focus().redo().run()}>
          <Redo2 className="w-4 h-4" />
        </ToolButton>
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
