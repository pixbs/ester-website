import type { Block } from 'payload'

import { anchor, heading, plate, preview } from '@/fields/block'

// Large pictures, laid out by their number.
export const Pictures: Block = {
  slug: 'pictures',
  interfaceName: 'PicturesBlock',
  custom: {
    forAgents:
      'Large pictures or screenshots, each with a caption, or with a title, a few sentences and a link. One is wide, two share a row, three are one tall and two stacked, and more follow in rows of two.',
  },
  labels: { singular: 'Pictures', plural: 'Pictures' },
  admin: preview('pictures'),
  fields: [
    heading,
    anchor,
    {
      name: 'flush',
      type: 'checkbox',
      label: 'From edge to edge, without gaps',
      admin: { description: 'For pictures without words.' },
    },
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Picture', plural: 'Pictures' },
      fields: plate,
    },
  ],
}
