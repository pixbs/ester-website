import type { Block } from 'payload'

import { anchor, heading, picture, preview } from '@/fields/block'

// Areas of work as strips, each with a picture, one result and the place of its picture.
export const Areas: Block = {
  slug: 'areas',
  interfaceName: 'AreasBlock',
  custom: {
    forAgents:
      'Areas of work side by side as strips, each with a picture, a title, one result, a few sentences and where its picture was taken; one stands open at a time.',
  },
  labels: { singular: 'Areas', plural: 'Areas' },
  admin: preview('areas'),
  fields: [
    heading,
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Area', plural: 'Areas' },
      fields: [
        { name: 'title', type: 'text', required: true },
        {
          name: 'result',
          type: 'text',
          admin: { description: 'One result of the work, in a line.' },
        },
        { name: 'text', type: 'textarea' },
        picture(),
        { name: 'place', type: 'text', admin: { description: 'Where the picture was taken.' } },
      ],
    },
  ],
}
