import type { Field, GlobalConfig } from 'payload'

import { signedIn, signedInOrSite } from '@/access'
import { address } from '@/fields/address'
import { picture } from '@/fields/block'
import { revalidateGlobal } from '@/hooks/revalidate'
import { forAgents } from '@/mcp'

const links = (name: string, description: string): Field => ({
  name,
  type: 'array',
  labels: { singular: 'Link', plural: 'Links' },
  admin: { description },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'label', type: 'text', localized: true, required: true, admin: { width: '50%' } },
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
  llmInstructions: forAgents('Site', '', '- Never write the email address into a page.'),
  fields: [
    {
      name: 'name',
      type: 'text',
      localized: true,
      required: true,
      defaultValue: 'Ester Xiao',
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
      admin: { description: 'Other ways to reach Ester, beside every form. For example LinkedIn.' },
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
    links('menu', 'At the head of every page. A part of the first page starts with /#.'),
    links('foot', 'At the foot of every page, for example the imprint.'),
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
