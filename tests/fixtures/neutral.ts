import type { Payload } from 'payload'

import type { Form, Page } from '../../src/payload-types'

type Language = 'en' | 'de' | 'zh'

const shared = { depth: 0, draft: false, fallbackLocale: false, overrideAccess: true } as const

// Running text as the editor stores it, under a heading where one is given.
export const lexical = (text: string, heading?: string) => ({
  root: {
    type: 'root',
    direction: null,
    format: '' as const,
    indent: 0,
    version: 1,
    children: [
      ...(heading
        ? [
            {
              type: 'heading',
              tag: 'h2',
              direction: null,
              format: '' as const,
              indent: 0,
              version: 1,
              children: [
                {
                  type: 'text',
                  text: heading,
                  format: 0,
                  detail: 0,
                  mode: 'normal',
                  style: '',
                  version: 1,
                },
              ],
            },
          ]
        : []),
      {
        type: 'paragraph',
        direction: null,
        format: '',
        indent: 0,
        version: 1,
        textFormat: 0,
        textStyle: '',
        children: [
          { type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 },
        ],
      },
    ],
  },
})

const home: Record<
  Language,
  { title: string; body: string; contact: string; searchTitle: string; description: string }
> = {
  en: {
    title: 'First page',
    body: 'Neutral text.',
    contact: 'Contact',
    searchTitle: 'A title for search results',
    description: 'A neutral sentence for search results.',
  },
  de: {
    title: 'Erste Seite',
    body: 'Neutraler Text.',
    contact: 'Kontakt',
    searchTitle: 'Ein Titel für Suchergebnisse',
    description: 'Ein neutraler Satz für Suchergebnisse.',
  },
  zh: {
    title: '第一頁',
    body: '中性文字。',
    contact: '聯絡',
    searchTitle: '搜尋結果的標題',
    description: '搜尋結果的中性句子。',
  },
}

const labels: Record<Language, [string, string]> = {
  en: ['Email', 'Message'],
  de: ['E-Mail', 'Nachricht'],
  zh: ['電子郵件', '訊息'],
}

const fields = (language: Language) =>
  [
    { blockType: 'email', name: 'email', label: labels[language][0], required: true },
    { blockType: 'textarea', name: 'message', label: labels[language][1], required: true },
  ] as NonNullable<Form['fields']>

// The smallest picture there is, and a whole one, since its cut for shared links is made from it.
const dot = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=',
  'base64',
)

const words = 'Neutral words that say nothing.'
const many = <T>(count: number, one: (at: number) => T) =>
  Array.from({ length: count }, (_, at) => one(at))

// Every block once, with as many items as break a pattern of two or four.
const every = (picture: number, form: number) => [
  {
    blockType: 'hero',
    heading: 'Two neutral\nlines',
    text: words,
    note: words,
    button: { label: 'A button', url: '/#topics' },
    picture,
  },
  {
    blockType: 'topics',
    anchor: 'topics',
    heading: 'Topics',
    items: many(3, (at) => ({
      title: `Topic ${at}`,
      text: words,
      figure: ['12', 'Donaudampfschiff', '氣候風險'][at],
    })),
  },
  {
    blockType: 'cases',
    heading: 'Cases',
    items: many(7, (at) => ({
      title: `Case ${at}`,
      text: words,
      url: '/',
      picture: at % 2 ? picture : undefined,
    })),
  },
  {
    blockType: 'roles',
    heading: 'Roles',
    text: words,
    items: many(6, (at) => ({
      word: ['Nachhaltigkeitsbeauftragte', '資深氣候風險顧問', 'Role'][at % 3],
      area: 'Area',
      note: 'Note',
      text: words,
      highlight: at === 1,
    })),
  },
  {
    blockType: 'lists',
    heading: 'Lists',
    items: many(4, (at) => ({ title: `List ${at}`, lines: [words, words] })),
  },
  {
    blockType: 'entries',
    heading: 'Entries',
    items: many(2, (at) => ({ title: `Entry ${at}`, note: 'Note', text: words })),
  },
  { blockType: 'story', heading: 'Story', text: words, picture, second: picture, caption: words },
  { blockType: 'fact', figure: '1,000', text: words, picture },
  {
    blockType: 'answers',
    items: many(2, (at) => ({ heading: `Answer ${at}`, text: words, large: at === 0 })),
  },
  { blockType: 'text', body: lexical(words, 'First part') },
  { blockType: 'text', contents: true, body: lexical(words, 'Second part') },
  { blockType: 'form', heading: 'Form', form },
  { blockType: 'next', title: 'Next', note: 'Note', url: '/', picture },
  { blockType: 'call', heading: 'Call', button: { label: 'A button', url: '/' } },
  { blockType: 'closing', heading: 'Closing', picture, turning: { picture } },
]

// Neutral content: the first page with a form in three languages, a page in English alone, and one
// with every block. Nothing about Ester.
export async function fill(payload: Payload) {
  const everything = { where: { id: { exists: true } }, ...shared }
  await payload.delete({ collection: 'pages', locale: 'en', ...everything })
  await payload.delete({ collection: 'form-submissions', ...everything })
  await payload.delete({ collection: 'media', locale: 'en', ...everything })
  await payload.delete({ collection: 'forms', locale: 'en', ...everything })

  await payload.updateGlobal({
    slug: 'site',
    data: {
      name: 'A name',
      email: 'site@example.com',
      links: [{ label: 'A link', url: 'https://example.com' }],
      menu: [{ label: 'A part', url: '/#form' }],
      foot: [{ label: 'A page', url: '/english-alone' }],
    },
    locale: 'en',
    ...shared,
  })

  const form = await payload.create({
    collection: 'forms',
    data: { title: 'Contact', fields: fields('en') },
    locale: 'en',
    ...shared,
  })
  for (const locale of ['de', 'zh'] as const)
    await payload.update({
      collection: 'forms',
      id: form.id,
      // The rows are the same ones in every language, so each keeps its id.
      data: {
        fields: fields(locale).map((field, at) => ({ ...field, id: form.fields![at].id })),
      },
      locale,
      ...shared,
    })

  const page = (
    language: Language,
  ): Pick<Page, 'title' | 'searchTitle' | 'description' | 'sections' | '_status'> => ({
    title: home[language].title,
    searchTitle: home[language].searchTitle,
    description: home[language].description,
    _status: 'published',
    sections: [
      { blockType: 'text', body: lexical(home[language].body) as never },
      { blockType: 'form', heading: home[language].contact, form: form.id },
    ],
  })
  const first = await payload.create({
    collection: 'pages',
    data: { ...page('en'), slug: 'home' } as Page,
    locale: 'en',
    ...shared,
  })
  for (const locale of ['de', 'zh'] as const)
    await payload.update({
      collection: 'pages',
      id: first.id,
      data: page(locale),
      locale,
      ...shared,
    })

  await payload.create({
    collection: 'pages',
    data: {
      title: 'English alone',
      slug: 'english-alone',
      description: 'A page written in English alone.',
      _status: 'published',
    } as Page,
    locale: 'en',
    ...shared,
  })

  // A field of every kind, each of which has to be filled in.
  const kinds = await payload.create({
    collection: 'forms',
    data: {
      title: 'Every field',
      fields: [
        { blockType: 'text', name: 'name', label: 'Name', required: true },
        { blockType: 'email', name: 'email', label: 'Email', required: true },
        { blockType: 'textarea', name: 'message', label: 'Message', required: true },
        {
          blockType: 'select',
          name: 'subject',
          label: 'Subject',
          options: [{ label: 'An option', value: 'option' }],
          required: true,
        },
        { blockType: 'checkbox', name: 'copy', label: 'A copy', required: true },
      ],
    },
    locale: 'en',
    ...shared,
  })

  const { id: picture } = await payload.create({
    collection: 'media',
    data: { alt: 'A dot' },
    file: { data: dot, mimetype: 'image/png', name: 'dot.png', size: dot.length },
    locale: 'en',
    ...shared,
  })
  await payload.updateGlobal({ slug: 'site', data: { share: picture }, locale: 'en', ...shared })
  await payload.create({
    collection: 'pages',
    data: {
      title: 'Every block',
      slug: 'every-block',
      description: 'A page with every block.',
      _status: 'published',
      sections: every(picture, kinds.id),
    } as Page,
    locale: 'en',
    ...shared,
  })
}
