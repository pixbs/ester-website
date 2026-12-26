import type { Block } from 'payload'

import { anchor, heading, picture, preview, url } from '@/fields/block'

// Pieces of work with a picture each.
export const Cases: Block = {
  slug: 'cases',
  interfaceName: 'CasesBlock',
  custom: {
    forAgents:
      'Pieces of work, each with a picture, one result, a few sentences and a link to its page; four make one round of wide and narrow ones.',
  },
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
        {
          name: 'result',
          type: 'text',
          admin: { description: 'One result of the work, in a line.' },
        },
        { name: 'text', type: 'textarea' },
        url({ description: 'Where the piece of work is told; a page of this site starts with /.' }),
        picture(),
      ],
    },
  ],
}
