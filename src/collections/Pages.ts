import type { CollectionConfig } from 'payload'

import { signedIn, signedInOrPublished } from '@/access'
import { Form } from '@/blocks/form/config'
import { Text } from '@/blocks/text/config'
import { noteDraft, revalidateChange, revalidateDelete } from '@/hooks/revalidate'
import { HOME, languages } from '@/i18n/address'
import { forAgents } from '@/mcp'

// The names a page's address may not take: the language codes and the site's own routes.
const reserved: string[] = [...languages, 'admin', 'api', 'send']

export const Pages: CollectionConfig = {
  slug: 'pages',
  access: {
    create: signedIn,
    read: signedInOrPublished,
    readVersions: signedIn,
    update: signedIn,
    delete: signedIn,
  },
  admin: {
    group: 'Content',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  authorship: false,
  llmInstructions: forAgents(
    'Pages',
    '',
    `- The page with the slug "${HOME}" is the first page, at /.`,
    '- The description is for search results and shared links: one or two sentences.',
  ),
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    {
      name: 'sections',
      type: 'blocks',
      localized: true,
      labels: { singular: 'Section', plural: 'Sections' },
      blocks: [Text, Form],
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      maxLength: 160,
      admin: { description: 'For search results and shared links.' },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: { description: 'For shared links.' },
    },
    {
      name: 'slug',
      type: 'slug',
      useAsSlug: 'title',
      admin: { description: `“${HOME}” is the first page.` },
      validate: (value: null | string | undefined) =>
        !value || !reserved.includes(value) || 'This name belongs to the system.',
    },
  ],
  hooks: {
    afterChange: [revalidateChange],
    afterDelete: [revalidateDelete],
    beforeOperation: [noteDraft],
  },
  versions: { drafts: { autosave: true }, maxPerDoc: 100 },
}
