import type { Block } from 'payload'

import { preview, tone } from '@/fields/block'

// The head of a page: its title on a field of colour.
export const Title: Block = {
  slug: 'title',
  interfaceName: 'TitleBlock',
  custom: {
    forAgents:
      'The head of a page that has no hero: its title on a field of colour. A fact may follow it.',
  },
  admin: preview('title'),
  fields: [
    {
      name: 'heading',
      type: 'text',
      admin: { description: 'Left empty, it is the title of the page.' },
    },
    tone,
  ],
}
