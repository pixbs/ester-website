import type { Block } from 'payload'

import { percent, picture, preview } from '@/fields/block'

// The end of a page: a name as wide as the window behind a picture that is cut out.
export const Closing: Block = {
  slug: 'closing',
  interfaceName: 'ClosingBlock',
  custom: {
    forAgents:
      'The end of a page: a name as wide as the window behind a picture cut out of its sky, of which one part may turn.',
  },
  admin: preview('closing'),
  fields: [
    {
      name: 'heading',
      type: 'text',
      required: true,
      admin: { description: 'A name of a word or two, set as wide as the window.' },
    },
    picture({ description: 'A wide view without its sky, as WebP or PNG.' }),
    {
      name: 'turning',
      type: 'group',
      admin: {
        description:
          'A part of the picture that turns, such as the blades of a turbine: x and y place its hub, axis tilts it in degrees, squash is the height of its circle.',
      },
      fields: [
        picture({ description: 'The turning part alone, on a picture of the same size.' }),
        {
          type: 'row',
          fields: [
            percent('x', 'Hub from the left', 50),
            percent('y', 'Hub from the top', 50),
            { name: 'axis', type: 'number', label: 'Tilt in degrees', defaultValue: 0 },
            percent('squash', 'Height of the circle', 100),
          ],
        },
      ],
    },
  ],
}
