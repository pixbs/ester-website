import type { PluginConfig } from '@payloadcms/plugin-form-builder/types'

import { isAdmin, isSite, signedIn, signedInOrSite } from '@/access'
import { forAgents } from '@/mcp'

// The site says what happens after a send and mails Site's address, so a form holds only its fields and its button.
const owned = ['confirmationType', 'confirmationMessage', 'redirect', 'emails']

export const forms: PluginConfig = {
  // Each field the form organism draws.
  fields: {
    text: true,
    email: true,
    textarea: true,
    select: true,
    checkbox: true,
    number: false,
    date: false,
    radio: false,
    message: false,
    country: false,
    state: false,
    payment: false,
    upload: false,
  },
  formOverrides: {
    access: { read: signedInOrSite, create: signedIn, update: signedIn, delete: signedIn },
    admin: { group: 'Content' },
    authorship: false,
    llmInstructions: forAgents('Forms', '', '- Field labels are nouns, one to three words.'),
    versions: false,
    fields: ({ defaultFields }) =>
      defaultFields.filter((field) => !('name' in field) || !owned.includes(field.name)),
  },
  formSubmissionOverrides: {
    // Written by the site's own code alone, read by the admin alone, and never changed.
    access: { create: isSite, read: isAdmin, update: () => false, delete: isAdmin },
    admin: { group: 'Records' },
    authorship: false,
    versions: false,
  },
}
