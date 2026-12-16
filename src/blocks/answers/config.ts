import type { Block } from 'payload'

import { anchor, preview } from '@/fields/block'

// Questions on the left and their answers on the right.
export const Answers: Block = {
  slug: 'answers',
  interfaceName: 'AnswersBlock',
  labels: { singular: 'Answers', plural: 'Answers' },
  admin: preview('answers'),
  fields: [
    anchor,
    {
      name: 'items',
      type: 'array',
      required: true,
      minRows: 1,
      labels: { singular: 'Answer', plural: 'Answers' },
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'text', type: 'textarea', required: true },
        { name: 'large', type: 'checkbox' },
      ],
    },
  ],
}
