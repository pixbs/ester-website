import type { Block, Field, UploadField } from 'payload'

import { address } from './address'

// What the blocks of a page share.

// The picture of the block in the drawer of the admin. The pictures show the owner's content, so they are kept outside
// the repository, and without their address the drawer shows the name alone.
export const preview = (slug: string): Block['admin'] =>
  process.env.BLOCK_PREVIEWS
    ? { images: { thumbnail: `${process.env.BLOCK_PREVIEWS}/${slug}.webp` } }
    : undefined

export const heading: Field = { name: 'heading', type: 'text' }

export const anchor: Field = {
  name: 'anchor',
  type: 'text',
  admin: { description: 'Its name in a link: “work” is reached by /#work.' },
  validate: (value: null | string | undefined) =>
    !value || /^[a-z][a-z\d-]*$/.test(value) || 'Small letters, numbers and hyphens.',
}

export const url = ({
  description = 'A page of this site starts with /.',
  required = false,
}: { description?: string; required?: boolean } = {}): Field => ({
  name: 'url',
  type: 'text',
  label: 'Address',
  required,
  validate: address,
  admin: { description },
})

export const button = ({ name = 'button', required = false } = {}): Field => ({
  name,
  type: 'group',
  fields: [{ type: 'row', fields: [{ name: 'label', type: 'text', required }, url({ required })] }],
})

export const picture = ({
  description,
  name = 'picture',
  required = false,
}: { description?: string; name?: string; required?: boolean } = {}): UploadField => ({
  name,
  type: 'upload',
  relationTo: 'media',
  required,
  admin: { description },
})

export const percent = (name: string, label: string, defaultValue: number): Field => ({
  name,
  type: 'number',
  label,
  min: 0,
  max: 100,
  defaultValue,
})
