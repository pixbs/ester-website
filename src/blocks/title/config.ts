import type { Block } from 'payload'

import { preview } from '@/fields/block'

// The head of a page: its title on a field of colour.
export const Title: Block = {
  slug: 'title',
  interfaceName: 'TitleBlock',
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
      options: [
        { label: 'Blue', value: '1' },
        { label: 'Sky', value: '2' },
        { label: 'Light sky', value: '3' },
        { label: 'Pale sky', value: '4' },
      ],
    },
  ],
}
