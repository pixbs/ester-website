import type { Block } from 'payload'

import { anchor, heading, preview, shown, tone } from '@/fields/block'

// A text on a field of colour, beside a picture that reaches the edge of the window.
export const Passage: Block = {
  slug: 'passage',
  interfaceName: 'PassageBlock',
  custom: {
    forAgents:
      'A title and a few paragraphs on a field of colour beside a large photo or a screenshot. Two in a row, with their pictures on opposite sides, make a checkerboard.',
  },
  admin: preview('passage'),
  fields: [
    heading,
    anchor,
    { name: 'text', type: 'textarea' },
    ...shown,
    {
      name: 'side',
      type: 'select',
      label: 'Side of the picture',
      required: true,
      defaultValue: 'left',
      options: [
        { label: 'Left', value: 'left' },
        { label: 'Right', value: 'right' },
      ],
    },
    tone,
  ],
}
