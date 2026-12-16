import type { Block } from 'payload'

// Any form of the form builder, under a heading.
export const Form: Block = {
  slug: 'form',
  interfaceName: 'FormBlock',
  fields: [
    { name: 'heading', type: 'text' },
    { name: 'form', type: 'relationship', relationTo: 'forms', required: true },
  ],
}
