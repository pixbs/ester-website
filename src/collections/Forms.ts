import type { PluginConfig } from '@payloadcms/plugin-form-builder/types'
import { type CollectionBeforeValidateHook, ValidationError } from 'payload'

import { isAdmin, isSite, signedIn, signedInOrSite } from '@/access'
import type { Form } from '@/payload-types'
import { forAgents } from '@/mcp'

// The site says what happens after a send and mails Site's address, so a form holds only its fields and its button.
const owned = ['confirmationType', 'confirmationMessage', 'redirect', 'emails']

type Row = NonNullable<Form['fields']>[number]
type Option = { id?: null | string; value: string }
const optionsOf = (row: Row): Option[] => ('options' in row && row.options) || []
const shape = (rows: Row[]) =>
  JSON.stringify(rows.map((row) => [row.blockType, row.name, optionsOf(row).map((o) => o.value)]))

// A row whose id is not one of those it may have keeps the one of the same name; the hooks of its fields, which run
// before this one, give a row sent without an id a new one.
const keep = <T extends { id?: null | string }>(
  row: T,
  ids: (null | string | undefined)[],
  id?: null | string,
) => {
  if (id && !ids.includes(row.id)) row.id = id
}

// The rows are shared by the languages and only their words are not, so a row sent without its id would replace the
// row of every language: it takes the id of the row of its name, and only English may change which rows there are.
const keepRows: CollectionBeforeValidateHook<Form> = ({ data, originalDoc, req }) => {
  const before = originalDoc?.fields
  if (!data?.fields || !before) return data
  const { localization } = req.payload.config
  const other = localization && req.locale !== localization.defaultLocale
  const refuse = (message: string) => {
    throw new ValidationError({ collection: 'forms', errors: [{ path: 'fields', message }] })
  }
  const names = data.fields.map(({ name }) => name)
  if (new Set(names).size < names.length) refuse('Each field of a form needs a name of its own.')
  if (other && shape(data.fields) !== shape(before))
    refuse(
      `In ${req.locale}, send the same fields with the same names and option values, in the same order, and change only their words. Add, remove or reorder fields in English.`,
    )
  for (const [at, sent] of data.fields.entries()) {
    let row = sent
    const same = before.find((one) => one.blockType === row.blockType && one.name === row.name)
    if (!same) continue
    // Outside English only the words change, so what a write leaves out keeps the value every language shares.
    if (other) {
      const { label, defaultValue } = row as { label?: string; defaultValue?: unknown }
      const options = optionsOf(row)
      data.fields[at] = row = { ...same, label, defaultValue } as Row
      if (options.length)
        Object.assign(row, {
          options: optionsOf(same).map((one, n) => ({
            ...one,
            label: (options[n] as { label?: string }).label,
          })),
        })
    }
    keep(
      row,
      before.map(({ id }) => id),
      same.id,
    )
    const options = optionsOf(same)
    for (const option of optionsOf(row))
      keep(
        option,
        options.map(({ id }) => id),
        options.find(({ value }) => value === option.value)?.id,
      )
  }
  return data
}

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
    hooks: { beforeValidate: [keepRows] },
    llmInstructions: forAgents(
      'Forms',
      '',
      '- A form holds its title, which only the admin shows and which is the same in every language, its fields, and submitButtonLabel, the words on its button. What happens after a send is the site’s.',
      '- The fields drawn are text, email, textarea, select and checkbox.',
      '- A field’s name is the key a message is sent under: small letters, the same in every language. Its label is a noun of one to three words.',
      '- width 50 sets a field beside the next one of width 50; without it a field takes the full width.',
    ),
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
