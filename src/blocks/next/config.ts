import type { Block } from 'payload'

import { picture, preview, url } from '@/fields/block'

// The way on to another page, as one large picture.
export const Next: Block = {
  slug: 'next',
  interfaceName: 'NextBlock',
  custom: {
    forAgents:
      'The way on to another page of the site, as one large picture, at the end of a page.',
  },
  admin: preview('next'),
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
      admin: { description: 'The name of the page it leads to.' },
    },
    { name: 'note', type: 'text', admin: { description: 'Such as: Next project' } },
    url({ required: true }),
    picture({ required: true }),
  ],
}
