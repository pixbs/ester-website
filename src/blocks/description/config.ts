import type { Block } from 'payload'

import { anchor, heading, preview } from '@/fields/block'

// A longer text made easy to scan: a large first sentence, then its parts under titles of their own.
export const Description: Block = {
  slug: 'description',
  interfaceName: 'DescriptionBlock',
  custom: {
    forAgents:
      'A longer text beside its heading: a large first sentence, a few paragraphs, then any number of parts, each with a title and a text, and a small note on data or sources.',
  },
  admin: preview('description'),
  fields: [
    heading,
    anchor,
    { name: 'lead', type: 'textarea', admin: { description: 'The first sentence, shown large.' } },
    { name: 'text', type: 'textarea' },
    {
      name: 'parts',
      type: 'array',
      labels: { singular: 'Part', plural: 'Parts' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
      ],
    },
    {
      name: 'note',
      type: 'textarea',
      admin: { description: 'A last word on data or sources, shown small.' },
    },
  ],
}
