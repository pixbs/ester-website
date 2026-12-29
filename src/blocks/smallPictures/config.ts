import type { Block } from 'payload'

import { anchor, heading, plate, preview } from '@/fields/block'

// Small pictures in rows, beside a text or alone.
export const SmallPictures: Block = {
  slug: 'smallPictures',
  interfaceName: 'SmallPicturesBlock',
  custom: {
    forAgents:
      'Small pictures for what supports a story and does not carry it, each with a caption; three in a row beside a heading and a text, four in a row without them.',
  },
  labels: { singular: 'Small pictures', plural: 'Small pictures' },
  admin: preview('smallPictures'),
  fields: [
    heading,
    anchor,
    { name: 'text', type: 'textarea' },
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
