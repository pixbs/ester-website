import type { Field, GlobalConfig } from 'payload'

import { signedIn, signedInOrSite } from '@/access'
import { address } from '@/fields/address'
import { picture } from '@/fields/block'
import { revalidateGlobal } from '@/hooks/revalidate'
import { forAgents } from '@/mcp'

// Named apart from the default, since the first version's shared rows stay in the old tables until a migration
// removes them.
const links = (name: string, description: string): Field => ({
  name,
  type: 'array',
  dbName: `site_${name}_by_language`,
  localized: true,
  labels: { singular: 'Link', plural: 'Links' },
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
        {
          name: 'url',
          type: 'text',
          label: 'Address',
          required: true,
          validate: address,
          admin: { width: '50%' },
        },
      ],
    },
  ],
})

// The values every page shares. One document that saves directly.
export const Site: GlobalConfig = {
  slug: 'site',
  access: { read: signedInOrSite, readVersions: signedIn, update: signedIn },
  admin: { group: 'Content' },
  authorship: false,
  llmInstructions: forAgents(
    'Site',
    '',
    '- Never write the email address into a page.',
    '- The name is needed in each language: write it with the first write in that language.',
    '- The menu and the foot are written in each language on their own: leave out the id of a row read in another language.',
  ),
  fields: [
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
    },
    {
      name: 'jobTitle',
      type: 'text',
      localized: true,
      admin: { description: 'What the owner does, for search engines, for example a job title.' },
    },
    {
      name: 'knowsLanguage',
      type: 'text',
      hasMany: true,
      label: 'Speaks',
      admin: {
        description:
          'The languages the owner speaks, for search engines, as codes: en, de, zh-Hant.',
      },
    },
    {
      name: 'email',
      type: 'email',
      required: true,
      admin: { description: 'Form messages go here. It is not shown on the site.' },
    },
    {
      name: 'links',
      type: 'array',
      labels: { singular: 'Link', plural: 'Links' },
      admin: {
        description:
          'Other ways to reach the owner, beside every form, the same in every language. Those that are web addresses are profiles to search engines.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'url',
              type: 'text',
              label: 'Address',
              required: true,
              validate: address,
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    links(
      'menu',
      'At the head of every page in this language. /#work leads to a part of the first page.',
    ),
    links('foot', 'At the foot of every page in this language, for example the imprint.'),
    {
      name: 'privacy',
      type: 'relationship',
      relationTo: 'pages',
      admin: {
        description:
          'The page on what happens to data, linked beside every form and in the cookie question. Without it, no link.',
      },
    },
    picture({
      name: 'share',
      description: 'The picture of a shared link for a page without its own, cut to 1200 by 630.',
    }),
    {
      name: 'mascot',
      type: 'group',
      admin: {
        description: 'The small guest of the cookie question and of the page for wrong addresses.',
      },
      fields: [
        picture({
          name: 'figure',
          description: 'Cut out, looking left, its feet at the foot of the picture.',
        }),
        picture({ name: 'crumb', description: 'What it picks at.' }),
        picture({ name: 'clouds', description: 'Cut out, for the sky of a wrong address.' }),
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  versions: false,
}
