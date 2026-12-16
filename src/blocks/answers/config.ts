import type { Block } from 'payload'

import { anchor, preview } from '@/fields/block'

// Questions on the left and their answers on the right.
export const Answers: Block = {
  slug: 'answers',
  interfaceName: 'AnswersBlock',
  custom: {
    forAgents:
      'Questions on the left and their answers on the right, for what a reader asks before hiring.',
  },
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
        { name: 'heading', type: 'text', required: true, admin: { description: 'The question.' } },
        { name: 'text', type: 'textarea', required: true, admin: { description: 'The answer.' } },
        {
          name: 'large',
          type: 'checkbox',
          admin: { description: 'Sets the answer large, for the ones that matter most.' },
        },
      ],
    },
  ],
}
