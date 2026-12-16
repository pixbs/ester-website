import type { Block } from 'payload'

import { button, percent, picture, preview } from '@/fields/block'

// The first screen of the site.
export const Hero: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  admin: preview('hero'),
  fields: [
    {
      name: 'heading',
      type: 'textarea',
      required: true,
      admin: {
        description: 'Each line stands on its own line. Two short lines fill the screen best.',
      },
    },
    { name: 'text', type: 'textarea' },
    { name: 'note', type: 'text', admin: { description: 'One bold line above the button.' } },
    button(),
    picture({ description: 'A person or a thing cut out of its ground, as WebP or PNG.' }),
    {
      name: 'subject',
      type: 'group',
      admin: {
        description:
          'The part of the picture that always stays in view, such as a face, in percent of the picture.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            percent('x', 'Middle from the left', 50),
            percent('top', 'From the top', 20),
            percent('height', 'Height', 20),
          ],
        },
      ],
    },
  ],
}
