import type { Block } from 'payload'

import { anchor, heading, picture, preview, url } from '@/fields/block'

// Pieces of work with a picture each.
export const Cases: Block = {
  slug: 'cases',
  interfaceName: 'CasesBlock',
  labels: { singular: 'Cases', plural: 'Cases' },
  admin: preview('cases'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Case', plural: 'Cases' },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'text', type: 'textarea' },
        url(),
        picture(),
      ],
    },
  ],
}
