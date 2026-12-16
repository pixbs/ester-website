import type { Block } from 'payload'

import { anchor, heading, picture, preview } from '@/fields/block'

// A wide picture with a text over its edge, and a small second picture.
export const Story: Block = {
  slug: 'story',
  interfaceName: 'StoryBlock',
  custom: {
    forAgents:
      'A wide picture with a text over its edge, and a small second picture with its caption.',
  },
  admin: preview('story'),
  fields: [
    heading,
    anchor,
    { name: 'text', type: 'textarea' },
    picture({ required: true, description: 'The wide picture.' }),
    picture({ name: 'second', description: 'The small picture.' }),
    { name: 'caption', type: 'text', admin: { description: 'Under the second picture.' } },
  ],
}
