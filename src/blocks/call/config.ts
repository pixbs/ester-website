import type { Block } from 'payload'

import { button, preview } from '@/fields/block'

// One sentence and one button.
export const Call: Block = {
  slug: 'call',
  interfaceName: 'CallBlock',
  admin: preview('call'),
  fields: [{ name: 'heading', type: 'text', required: true }, button({ required: true })],
}
