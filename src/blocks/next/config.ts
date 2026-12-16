import type { Block } from 'payload'

import { picture, preview, url } from '@/fields/block'

// The way on to another page, as one large picture.
export const Next: Block = {
  slug: 'next',
  interfaceName: 'NextBlock',
  admin: preview('next'),
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'note', type: 'text', admin: { description: 'Such as: Next project' } },
    url({ required: true }),
    picture({ required: true }),
  ],
}
