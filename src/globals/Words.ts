import type { Field, GlobalConfig } from 'payload'

import { signedIn, signedInOrSite } from '@/access'
import { registry } from '@/consent/registry'
import { revalidateGlobal } from '@/hooks/revalidate'
import en from '@/i18n/en'
import { forAgents } from '@/mcp'

// Where each word stands, for the one who changes it; a word the code adds later still says what it replaces.
const where: Record<string, string> = {
  soon: 'The sentence of the first page while it has no page.',
  languages: 'The list of languages in the menu, as a screen reader names it.',
  links: 'The links at the foot, as a screen reader names them.',
  main: 'The menu, as a screen reader names it.',
  menu: 'The button that opens the menu on a phone.',
  skip: 'The first link of a page, seen when moving with the keyboard.',
  contents: 'The heading of the contents beside a long text.',
  privacy: 'The link to the privacy page, beside every form and in the cookie question.',
  top: 'The last link at the foot.',
  slides: 'A row of pictures that moves sideways, as a screen reader names it.',
  'slides.label': 'The row, where it has no heading.',
  'slides.back': 'The arrow to the picture before.',
  'slides.on': 'The arrow to the picture after.',
  form: 'Every form: its button, its answers and its faults.',
  'form.send': 'The button.',
  'form.sending': 'The button while it sends.',
  'form.sentTitle': 'The heading after a message is sent.',
  'form.sent': 'The sentence after a message is sent.',
  'form.missing': 'The fault when fields are empty; {list} names them.',
  'form.address': 'The fault when the email address is not complete.',
  'form.limited': 'The fault when too many messages come from one place.',
  'form.failed': 'The fault when a message is not sent.',
  'form.choose': 'The first line of a list to choose from.',
  'form.required': 'Beside a field that must be filled in.',
  'form.incomplete': 'Beside a field that is not complete.',
  lost: 'The page for a wrong address.',
  'lost.title': 'Its heading, and the title of the tab.',
  'lost.text': 'The sentence under the heading.',
  'lost.back': 'The link to the first page.',
  consent: 'The cookie question and its settings.',
  'consent.accept': 'The button that says yes.',
  'consent.decline': 'The button that says no.',
  'consent.settings': 'The button that opens the settings, at the foot and in the question.',
  'consent.close': 'The button that closes the settings.',
  'consent.save': 'The button that saves the settings.',
  'consent.needed': 'The heading of what the website needs, in the settings.',
  'consent.always': 'Beside what the website needs: it cannot be switched off.',
  'consent.kept': 'In the settings: how long the answer is kept.',
  draft: 'The line the owner sees while looking at drafts.',
  'draft.text': 'The line itself.',
  'draft.leave': 'The link that leaves the drafts.',
  error: 'The page when a page fails.',
  'error.title': 'Its heading, and the title of the tab.',
  'error.text': 'The sentence under the heading.',
  'error.retry': 'The button that tries again.',
  'error.back': 'The link to the first page.',
  cookies: 'What the cookie question asks. A change here asks every visitor again.',
}

const fieldsOf = (words: object, path: string[] = []): Field[] =>
  Object.entries(words).map(([name, word]): Field => {
    const at = [...path, name].join('.')
    return typeof word === 'string'
      ? {
          name,
          type: 'text',
          localized: true,
          admin: { description: [where[at], `Empty: “${word}”`].filter(Boolean).join(' ') },
        }
      : {
          name,
          type: 'group',
          admin: { description: where[at] },
          fields: fieldsOf(word, [...path, name]),
        }
  })

// Every word a visitor reads that no page holds. Each one left empty is the word of the code, in its language.
export const Words: GlobalConfig = {
  slug: 'words',
  access: { read: signedInOrSite, readVersions: signedIn, update: signedIn },
  admin: { group: 'Content' },
  authorship: false,
  llmInstructions: forAgents(
    'Words',
    '',
    '- Each description says where a word stands and quotes the English word of the code that stands there while it is empty.',
    '- Write a word only to change it, in the language written. A word with {list} keeps {list}.',
    '- An empty string gives a word back to the code.',
  ),
  fields: [
    ...fieldsOf(en),
    {
      name: 'cookies',
      type: 'group',
      admin: { description: where.cookies },
      fields: registry.map(({ id, title, purpose, details }) => ({
        name: id,
        type: 'group',
        fields: [
          {
            name: 'title',
            type: 'text',
            localized: true,
            admin: { description: `The heading of the question. Empty: “${title.en}”` },
          },
          {
            name: 'purpose',
            type: 'textarea',
            localized: true,
            admin: { description: `The question itself. Empty: “${purpose.en}”` },
          },
          {
            name: 'details',
            type: 'textarea',
            localized: true,
            admin: {
              description: `In the settings: who does it and what it keeps. Empty: “${details.en}”`,
            },
          },
        ],
      })),
    },
  ],
  hooks: { afterChange: [revalidateGlobal] },
  versions: false,
}
