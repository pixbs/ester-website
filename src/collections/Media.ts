import type { CollectionConfig, TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

import { signedIn, signedInOrSite } from '@/access'
import { revalidateChange, revalidateDelete } from '@/hooks/revalidate'
import { forAgents } from '@/mcp'

// Only English is required, since the other languages are written after it.
const alt: TextFieldSingleValidation = (value, options) =>
  text(value, { ...options, required: options.req.locale === 'en' })

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: signedIn,
    // A file is for every visitor, as it is in the cloud; what is written about it is not listed.
    read: (args) => Boolean(args.isReadingStaticFile) || signedInOrSite(args),
    update: signedIn,
    delete: signedIn,
  },
  admin: { group: 'Content' },
  authorship: false,
  fields: [
    { name: 'alt', type: 'text', localized: true, validate: alt },
    {
      name: 'credit',
      type: 'text',
      admin: { description: 'Who made it, and its licence, where it is not the owner’s own.' },
    },
  ],
  hooks: {
    afterChange: [revalidateChange],
    afterDelete: [revalidateDelete],
  },
  llmInstructions: forAgents(
    'Media',
    '',
    '- alt says what the picture shows, in one sentence.',
    '- A picture by someone else always has its credit.',
  ),
  upload: {
    focalPoint: true,
    // A picture too large to send inline comes by address, from this one host only.
    pasteURL: process.env.MEDIA_URL_HOST
      ? { allowList: [{ hostname: process.env.MEDIA_URL_HOST, protocol: 'https' }] }
      : undefined,
  },
  versions: false,
}
