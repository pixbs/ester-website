import type { Block } from 'payload'

import { anchor, heading, preview } from '@/fields/block'

// Subjects as fields of colour, each with one large number or word.
export const Topics: Block = {
  slug: 'topics',
  interfaceName: 'TopicsBlock',
  custom: {
    forAgents:
      'Subjects side by side as fields of colour, each with a title, a few sentences and one large number or word.',
  },
  labels: { singular: 'Topics', plural: 'Topics' },
  admin: preview('topics'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Topic', plural: 'Topics' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        {
          name: 'figure',
          type: 'text',
          admin: { description: 'One number or short word from the text, shown very large.' },
        },
      ],
    },
  ],
}
