import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Text } from '@/ds/templates/Text'
import type { TextBlock } from '@/payload-types'

const text = (value: string) => ({ type: 'text', version: 1, text: value })
const link = (fields: object) => ({
  type: 'link',
  version: 1,
  fields,
  children: [text('here')],
})

const render = (fields: object[]) =>
  renderToStaticMarkup(
    createElement(Text, {
      language: 'de',
      section: {
        blockType: 'text',
        body: {
          root: {
            type: 'root',
            version: 1,
            children: [{ type: 'paragraph', version: 1, children: fields.map(link) }],
          },
        },
      } as unknown as TextBlock,
      words: { consent: {}, contents: '' } as never,
    }),
  )

describe('a link in running text', () => {
  it('stays in the language when it is typed, and leaves files and other sites alone', () => {
    const html = render([
      { linkType: 'custom', url: '/imprint' },
      { linkType: 'custom', url: '/imprint#part' },
      { linkType: 'custom', url: '#part' },
      { linkType: 'custom', url: '/api/media/file/a.pdf' },
      { linkType: 'custom', url: 'https://example.com/a', newTab: true },
    ])
    expect(html).toContain('href="/de/imprint"')
    expect(html).toContain('href="/de/imprint#part"')
    expect(html).toContain('href="#part"')
    expect(html).toContain('href="/api/media/file/a.pdf"')
    expect(html).toContain('rel="noopener noreferrer"')
    expect(html).toContain('target="_blank"')
  })
})
