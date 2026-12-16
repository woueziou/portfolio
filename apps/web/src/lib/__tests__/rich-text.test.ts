import { describe, expect, it } from 'vitest'
import {
  isDocEmpty,
  isRichDoc,
  parseSectionContent,
  plainTextToDoc,
  sectionToHtml,
  serializeSectionContent,
} from '../rich-text'

const doc = (...content: object[]) => ({ type: 'doc', content })
const p = (text: string, marks?: object[]) => ({
  type: 'paragraph',
  content: [{ type: 'text', text, ...(marks ? { marks } : {}) }],
})

describe('sectionToHtml', () => {
  it('returns an empty string for null, empty and blank values', () => {
    expect(sectionToHtml(null)).toBe('')
    expect(sectionToHtml(undefined)).toBe('')
    expect(sectionToHtml('   ')).toBe('')
  })

  it('keeps legacy plain text readable: paragraphs and line breaks', () => {
    expect(sectionToHtml('one\ntwo\n\nthree')).toBe('<p>one<br />two</p><p>three</p>')
  })

  it('escapes HTML in legacy plain text', () => {
    expect(sectionToHtml('<script>x</script>')).toBe('<p>&lt;script&gt;x&lt;/script&gt;</p>')
  })

  it('does not treat text starting with a brace as a document', () => {
    expect(sectionToHtml('{not json}')).toBe('<p>{not json}</p>')
  })

  it('renders a serialized document with bold, list and code', () => {
    const value = JSON.stringify(
      doc(
        p('Hello', [{ type: 'bold' }]),
        {
          type: 'bulletList',
          content: [{ type: 'listItem', content: [p('item')] }],
        },
        p('npm i', [{ type: 'code' }]),
      ),
    )
    expect(sectionToHtml(value)).toBe(
      '<p><strong>Hello</strong></p><ul><li><p>item</p></li></ul><p><code>npm i</code></p>',
    )
  })

  it('renders links with a safe rel', () => {
    const value = JSON.stringify(
      doc(p('site', [{ type: 'link', attrs: { href: 'https://a.dev' } }])),
    )
    expect(sectionToHtml(value)).toContain('href="https://a.dev"')
    expect(sectionToHtml(value)).toContain('rel="noopener noreferrer"')
  })

  it('returns an empty string for a document with no visible content', () => {
    expect(sectionToHtml(JSON.stringify(doc({ type: 'paragraph' })))).toBe('')
  })
})

describe('parse / serialize', () => {
  it('round-trips a document', () => {
    const value = JSON.stringify(doc(p('hi')))
    expect(serializeSectionContent(parseSectionContent(value))).toBe(value)
  })

  it('opens legacy plain text as paragraphs with hard breaks', () => {
    expect(plainTextToDoc('a\nb\n\nc')).toEqual(
      doc(
        {
          type: 'paragraph',
          content: [
            { type: 'text', text: 'a' },
            { type: 'hardBreak' },
            { type: 'text', text: 'b' },
          ],
        },
        { type: 'paragraph', content: [{ type: 'text', text: 'c' }] },
      ),
    )
  })

  it('stores an empty editor as an empty string so the section is hidden', () => {
    expect(serializeSectionContent(parseSectionContent(null))).toBe('')
    expect(
      serializeSectionContent(doc({ type: 'paragraph', content: [{ type: 'text', text: '  ' }] })),
    ).toBe('')
  })

  it('detects documents versus plain text', () => {
    expect(isRichDoc(JSON.stringify(doc(p('x'))))).toBe(true)
    expect(isRichDoc('plain')).toBe(false)
    expect(isRichDoc('{"type":"other"}')).toBe(false)
    expect(isRichDoc(null)).toBe(false)
  })

  it('treats an image as content', () => {
    expect(isDocEmpty(doc({ type: 'image', attrs: { src: 'x' } }))).toBe(false)
  })
})
