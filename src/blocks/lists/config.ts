import type { Block } from 'payload'

import { anchor, heading, preview } from '@/fields/block'

// Short facts in columns.
export const Lists: Block = {
  slug: 'lists',
  interfaceName: 'ListsBlock',
  custom: {
    forAgents:
      'Short facts in columns, each column under its title, one line per fact, such as skills or languages.',
  },
  labels: { singular: 'Lists', plural: 'Lists' },
  admin: preview('lists'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Column', plural: 'Columns' },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'lines',
          type: 'text',
          hasMany: true,
          required: true,
          admin: { description: 'One fact per line.' },
        },
      ],
    },
  ],
}
