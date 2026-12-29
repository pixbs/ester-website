import type { Block } from 'payload'

import { anchor, heading, plate, preview } from '@/fields/block'

// Steps of a story in a row that moves sideways: one stands in full, and the next one shows at the edge.
export const Rail: Block = {
  slug: 'rail',
  interfaceName: 'RailBlock',
  custom: {
    forAgents:
      'A carousel for steps that belong in an order, such as the screens of a product: each has a picture or a screenshot, a title, a text and a link to more of it.',
  },
  labels: { singular: 'Carousel', plural: 'Carousels' },
  admin: preview('rail'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Slide', plural: 'Slides' },
      fields: plate,
    },
  ],
}
