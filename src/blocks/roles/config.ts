import type { Block } from 'payload'

import { anchor, heading, preview } from '@/fields/block'

// A career from the top down, where the word of each step is smaller than the one above.
export const Roles: Block = {
  slug: 'roles',
  interfaceName: 'RolesBlock',
  custom: {
    forAgents:
      'A career from the top down: the level of each step set very large and smaller than the one above, with its area, when or where, and a few sentences.',
  },
  labels: { singular: 'Roles', plural: 'Roles' },
  admin: preview('roles'),
  fields: [
    heading,
    anchor,
    { name: 'text', type: 'textarea' },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Step', plural: 'Steps' },
      fields: [
        {
          name: 'word',
          type: 'text',
          required: true,
          admin: { description: 'The level alone, such as Manager. It is set very large.' },
        },
        { name: 'area', type: 'text' },
        { name: 'note', type: 'text', admin: { description: 'When, or where.' } },
        { name: 'text', type: 'textarea' },
        { name: 'highlight', type: 'checkbox', admin: { description: 'On a band of orange.' } },
      ],
    },
  ],
}
