import type { Block } from 'payload'

import { picture, url } from '@/fields/block'

// Within running text: pictures by someone else, each with what its licence asks to be said.
export const Credits: Block = {
  slug: 'credits',
  interfaceName: 'CreditsBlock',
  fields: [
    {
      name: 'items',
      type: 'array',
      required: true,
      labels: { singular: 'Picture', plural: 'Pictures' },
      fields: [
        picture({ required: true }),
        {
          name: 'facts',
          type: 'array',
          required: true,
          admin: { description: 'Such as title, author, licence, source and changes.' },
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'text', type: 'text', required: true },
            url(),
          ],
        },
      ],
    },
  ],
}
