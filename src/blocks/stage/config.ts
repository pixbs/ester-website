import type { Block } from 'payload'

import { anchor, button, picture, preview } from '@/fields/block'

// Photos as wide as the window, one at a time, each with a card that says what it stands for.
export const Stage: Block = {
  slug: 'stage',
  interfaceName: 'StageBlock',
  custom: {
    forAgents:
      'A carousel of large photos, one filling the window at a time: each has a card with a title, a text and a link to more of it. Never for screenshots, as the photo is cut.',
  },
  labels: { singular: 'Carousel of large photos', plural: 'Carousels of large photos' },
  admin: preview('stage'),
  fields: [
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Slide', plural: 'Slides' },
      fields: [
        picture({ required: true }),
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        button({ name: 'link' }),
      ],
    },
  ],
}
