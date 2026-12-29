import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { Pages } from '@/collections/Pages'

const sections = Pages.fields.find((field) => 'name' in field && field.name === 'sections')
const blocks = sections?.type === 'blocks' ? sections.blocks : []

describe('the picture of a block in the admin', () => {
  it.each(blocks.map((block) => [block.slug, block]))('%s has its file', (slug, block) => {
    expect(block.admin?.images?.thumbnail).toBe(`/blocks/${slug}.webp`)
    expect(existsSync(`public/blocks/${slug}.webp`)).toBe(true)
  })

  it('is looked for at every block', () => expect(blocks).not.toHaveLength(0))
})
