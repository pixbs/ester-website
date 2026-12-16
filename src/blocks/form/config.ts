import type { Block } from 'payload'

import { anchor, heading, picture, preview } from '@/fields/block'

// Any form of the form builder, beside a picture. The links of Site stand next to its button.
export const Form: Block = {
  slug: 'form',
  interfaceName: 'FormBlock',
  admin: preview('form'),
  fields: [
    heading,
    anchor,
    { name: 'text', type: 'textarea' },
    picture(),
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
  ],
}
