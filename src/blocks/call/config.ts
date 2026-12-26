import type { Block } from 'payload'

import { button, preview } from '@/fields/block'

// One sentence and one button.
export const Call: Block = {
  slug: 'call',
  interfaceName: 'CallBlock',
  custom: {
    forAgents:
      'One sentence and one button that asks the reader to act, between other blocks or at the end of a page.',
  },
  admin: preview('call'),
  fields: [
    { name: 'heading', type: 'text', required: true, admin: { description: 'The one sentence.' } },
    button({ required: true }),
    { name: 'highlight', type: 'checkbox', admin: { description: 'On a band of orange.' } },
  ],
}
