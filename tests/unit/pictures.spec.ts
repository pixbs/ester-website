import { describe, expect, it } from 'vitest'

import { sizesIn } from '@/ds/molecules/Picture'
import { firstPictured } from '@/ds/templates/Section'
import type { Page } from '@/payload-types'

type Block = NonNullable<Page['sections']>[number]

const picture = { alt: '', height: 600, url: '/a.png', width: 900 }

describe('a picture', () => {
  it('says the width it is drawn at, not that of its frame', () => {
    // A wide picture in a tall frame is drawn as wide as the frame is tall, times its ratio.
    expect(
      sizesIn(
        [
          { below: 600, width: 100, height: 100 },
          { width: 100, height: 40 },
        ],
        1.5,
      ),
    ).toBe('(width <= 600px) 150vw, 100vw')
    expect(
      sizesIn(
        [
          { below: 860, width: 0, height: 0 },
          { width: 38, height: 60 },
        ],
        0.5,
      ),
    ).toBe('(width <= 860px) 0px, 38vw')
  })

  it('loads ahead in the first block that draws one, and in no other', () => {
    const title = { blockType: 'title' } as Block
    const fact = { blockType: 'fact', picture } as Block
    const bare = { blockType: 'cases', items: [{ title: 'A' }] } as Block
    const listed = {
      blockType: 'text',
      contents: true,
      picture,
      body: { root: { children: [{ type: 'heading', tag: 'h2', children: [] }] } },
    } as unknown as Block
    expect(firstPictured([title, fact, fact])).toBe(1)
    expect(firstPictured([bare, listed, title, fact])).toBe(3)
    expect(firstPictured([title, bare])).toBe(-1)
  })
})
