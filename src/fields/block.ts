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

// The field of colour a block stands on.
export const tone: Field = {
  name: 'tone',
  type: 'select',
  required: true,
  defaultValue: '2',
  admin: {
    description: 'The colour, from dark to pale: 1 blue, 2 sky, 3 light sky, 4 pale sky.',
  },
  options: [
    { label: 'Blue', value: '1' },
    { label: 'Sky', value: '2' },
    { label: 'Light sky', value: '3' },
    { label: 'Pale sky', value: '4' },
  ],
}

// A photo fills its frame; a screenshot is shown whole, and a phone may show a detail of it in its place.
export const shown: Field[] = [
  picture({ required: true }),
  { name: 'whole', type: 'checkbox', label: 'A screenshot: shown whole, never cut' },
  {
    ...picture({ name: 'phonePicture' }),
    admin: {
      condition: (_, siblings) => Boolean(siblings?.whole),
      description: 'A detail for the phone, where a whole screen is too small to read.',
    },
  },
]

// A picture with a caption, or with a title and a text, and a link to more of it.
export const plate: Field[] = [
  ...shown,
  { name: 'title', type: 'text' },
  { name: 'text', type: 'textarea', admin: { description: 'Without a title it is a caption.' } },
  button({ name: 'link' }),
]
