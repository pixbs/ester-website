import type { Block } from 'payload'

import { anchor, picture, preview } from '@/fields/block'

// A picture and the one number that matters. After a title it lies over the title’s foot.
export const Fact: Block = {
  slug: 'fact',
  interfaceName: 'FactBlock',
  custom: {
    forAgents:
      'One number that matters, with a sentence and a picture. Right after a title block it lies over the foot of the title.',
  },
  admin: preview('fact'),
  fields: [
    anchor,
    {
      name: 'figure',
      type: 'text',
      required: true,
      admin: { description: 'The number with its unit, set very large.' },
    },
    {
      name: 'text',
      type: 'textarea',
      required: true,
      admin: { description: 'What the number means, in a sentence.' },
    },
    picture({ required: true }),
  ],
}
