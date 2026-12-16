import Link from '@tiptap/extension-link'
import Underline from '@tiptap/extension-underline'
import { EditorContent, type JSONContent, useEditor } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { Bold, Code, Italic, Link2, List, ListOrdered, Unlink } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { parseSectionContent, serializeSectionContent } from '@/lib/rich-text'
import { cn } from '@/lib/utils'

interface RichTextFieldProps {
  id: string
  /** Stored value: legacy plain text or a serialized TipTap document. */
  value: string
  /** Called with the stored value; an empty editor yields an empty string. */
  onChange: (value: string) => void
  placeholder?: string
}

/**
 * Compact TipTap editor for project case-study sections. Same look as the other
 * admin fields (`bg-muted/50`, no border); bold, italic, lists, code and links.
 */
export default function RichTextField({ id, value, onChange, placeholder }: RichTextFieldProps) {
  const [linkOpen, setLinkOpen] = useState(false)
  const [linkUrl, setLinkUrl] = useState('')

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: false,
        codeBlock: false,
        blockquote: false,
        horizontalRule: false,
      }),
      Underline,
      Link.configure({
        openOnClick: false,
        autolink: true,
        HTMLAttributes: { rel: 'noopener noreferrer', target: '_blank' },
      }),
    ],
    content: parseSectionContent(value),
    editorProps: {
      attributes: {
        id,
        'aria-label': placeholder ?? 'Section content',
        class:
          'prose prose-sm dark:prose-invert max-w-none min-h-28 px-3 py-2 focus:outline-none prose-p:my-1.5 prose-ul:my-1.5 prose-ol:my-1.5 prose-a:text-primary prose-code:bg-muted prose-code:px-1 prose-code:rounded',
      },
    },
    onUpdate: ({ editor: e }) => onChange(serializeSectionContent(e.getJSON() as JSONContent)),
  })

  if (!editor) return <div className="min-h-28 bg-muted/50" />

  const tool = (label: string, active: boolean, onClick: () => void, icon: React.ReactNode) => (
    <Button
      type="button"
      variant="ghost"
      size="icon-xs"
      aria-label={label}
      aria-pressed={active}
      title={label}
      className={cn(active && 'bg-background')}
      onMouseDown={(e) => e.preventDefault()}
      onClick={onClick}
    >
      {icon}
    </Button>
  )

  const applyLink = () => {
    const url = linkUrl.trim()
    if (url) {
      const href = /^(https?:|mailto:|tel:|\/|#)/i.test(url) ? url : `https://${url}`
      editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
    }
    setLinkOpen(false)
    setLinkUrl('')
  }

  return (
    <div className="bg-muted/50">
      <div className="flex items-center gap-0.5 px-1.5 py-1 border-b border-border/40">
        {tool(
          'Bold',
          editor.isActive('bold'),
          () => editor.chain().focus().toggleBold().run(),
          <Bold />,
        )}
        {tool(
          'Italic',
          editor.isActive('italic'),
          () => editor.chain().focus().toggleItalic().run(),
          <Italic />,
        )}
        {tool(
          'Inline code',
          editor.isActive('code'),
          () => editor.chain().focus().toggleCode().run(),
          <Code />,
        )}
        {tool(
          'Bullet list',
          editor.isActive('bulletList'),
          () => editor.chain().focus().toggleBulletList().run(),
          <List />,
        )}
        {tool(
          'Numbered list',
          editor.isActive('orderedList'),
          () => editor.chain().focus().toggleOrderedList().run(),
          <ListOrdered />,
        )}
        {tool(
          'Link',
          editor.isActive('link') || linkOpen,
          () => {
            setLinkUrl((editor.getAttributes('link').href as string | undefined) ?? '')
            setLinkOpen((o) => !o)
          },
          <Link2 />,
        )}
        {editor.isActive('link') &&
          tool('Remove link', false, () => editor.chain().focus().unsetLink().run(), <Unlink />)}
      </div>
      {linkOpen && (
        <div className="flex items-center gap-2 px-2 py-1.5 border-b border-border/40">
          <Input
            autoFocus
            type="text"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                applyLink()
              }
              if (e.key === 'Escape') setLinkOpen(false)
            }}
            placeholder="https://…"
            className="h-7 border-0 bg-background/60 text-xs"
          />
          <Button type="button" size="xs" onClick={applyLink}>
            Apply
          </Button>
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  )
}
