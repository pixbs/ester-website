import type { GlobalConfig } from 'payload'

import { signedIn, signedInOrSite } from '@/access'
import { address } from '@/fields/address'
import { revalidateGlobal } from '@/hooks/revalidate'
import { forAgents } from '@/mcp'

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
      admin: { description: 'Shown at the foot of every page, for example LinkedIn.' },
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
  ],
  hooks: { afterChange: [revalidateGlobal] },
  versions: false,
}
