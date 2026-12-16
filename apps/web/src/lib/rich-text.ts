/**
 * Rich text for project case-study sections (problem, role, tech choices, outcome).
 *
 * The four text columns hold either legacy plain text or a serialized TipTap
 * document. Plain text keeps rendering as before (paragraphs and line breaks), so
 * no data migration is needed.
 */
import type { JSONContent } from '@tiptap/core'
import { renderTiptapToHtml } from './html-renderer'

const EMPTY_DOC: JSONContent = { type: 'doc', content: [{ type: 'paragraph' }] }

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}

function tryParseDoc(value: string): JSONContent | null {
  const trimmed = value.trim()
  if (!trimmed.startsWith('{')) return null
  try {
    const parsed = JSON.parse(trimmed) as JSONContent
    return parsed.type === 'doc' ? parsed : null
  } catch {
    return null
  }
}

/** True when the stored value is a TipTap document rather than legacy plain text. */
export function isRichDoc(value: string | null | undefined): boolean {
  return value ? tryParseDoc(value) !== null : false
}

/** Plain text to a TipTap doc: blank lines split paragraphs, single newlines become line breaks. */
export function plainTextToDoc(text: string): JSONContent {
  const paragraphs = text
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
  if (paragraphs.length === 0) return EMPTY_DOC
  return {
    type: 'doc',
    content: paragraphs.map((p) => ({
      type: 'paragraph',
      content: p.split('\n').flatMap((line, i) => {
        const nodes: JSONContent[] = i > 0 ? [{ type: 'hardBreak' }] : []
        if (line) nodes.push({ type: 'text', text: line })
        return nodes
      }),
    })),
  }
}

/** Stored value to an editor document. */
export function parseSectionContent(value: string | null | undefined): JSONContent {
  if (!value?.trim()) return EMPTY_DOC
  return tryParseDoc(value) ?? plainTextToDoc(value)
}

/** True when a document has no visible content (no text, no image, no rule). */
export function isDocEmpty(doc: JSONContent): boolean {
  if (doc.type === 'text') return !doc.text?.trim()
  if (doc.type === 'image' || doc.type === 'horizontalRule') return false
  return (doc.content ?? []).every(isDocEmpty)
}

/** Editor document to the stored value; an empty document becomes an empty string. */
export function serializeSectionContent(doc: JSONContent): string {
  return isDocEmpty(doc) ? '' : JSON.stringify(doc)
}

/** Stored value to HTML for the public page. Empty string when there is nothing to show. */
export function sectionToHtml(value: string | null | undefined): string {
  if (!value?.trim()) return ''
  const doc = tryParseDoc(value)
  if (doc) return isDocEmpty(doc) ? '' : renderTiptapToHtml(doc)
  return value
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
    .join('')
}
