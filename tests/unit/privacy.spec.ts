import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'

import { Privacy } from '@/ds/molecules/Privacy'

const line = (href: null | string) =>
  renderToStaticMarkup(createElement(Privacy, { href, label: 'What happens to your data' }))

describe('The line to the privacy page', () => {
  it('leads there, and is not drawn while Site names no page', () => {
    expect(line('/de/privacy')).toBe(
      '<p class="note"><a class="link" href="/de/privacy">What happens to your data</a></p>',
    )
    expect(line(null)).toBe('')
  })
})
