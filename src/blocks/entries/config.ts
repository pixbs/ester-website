import type { Block } from 'payload'

import { anchor, heading, preview } from '@/fields/block'

// Events one under the other.
export const Entries: Block = {
  slug: 'entries',
  interfaceName: 'EntriesBlock',
  custom: {
    forAgents:
      'Events one under the other, each with a title, when or where, and a few sentences, such as education or talks.',
  },
  labels: { singular: 'Entries', plural: 'Entries' },
  admin: preview('entries'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Entry', plural: 'Entries' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'note', type: 'text', admin: { description: 'When, or where.' } },
        { name: 'text', type: 'textarea' },
      ],
    },
  ],
}
