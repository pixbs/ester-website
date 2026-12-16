import type { Block } from 'payload'

import { anchor, picture, preview } from '@/fields/block'

// A picture and the one number that matters. After a title it lies over the title’s foot.
export const Fact: Block = {
  slug: 'fact',
  interfaceName: 'FactBlock',
  admin: preview('fact'),
  fields: [
    anchor,
    { name: 'figure', type: 'text', required: true },
    { name: 'text', type: 'textarea', required: true },
    picture({ required: true }),
  ],
}
