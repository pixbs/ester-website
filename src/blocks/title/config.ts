import type { Block } from 'payload'

import { preview } from '@/fields/block'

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
    {
      name: 'tone',
      type: 'select',
      required: true,
      defaultValue: '2',
      admin: {
        description: 'The colour, from dark to pale: 1 blue, 2 sky, 3 light sky, 4 pale sky.',
      },
      options: [
        { label: 'Blue', value: '1' },
        { label: 'Sky', value: '2' },
        { label: 'Light sky', value: '3' },
        { label: 'Pale sky', value: '4' },
      ],
    },
  ],
}
