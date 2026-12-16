import type { Payload } from 'payload'

import type { Form, Page } from '../../src/payload-types'

type Language = 'en' | 'de' | 'zh'

const shared = { depth: 0, draft: false, fallbackLocale: false, overrideAccess: true } as const

// Running text as the editor stores it.
export const lexical = (text: string) => ({
  root: {
    type: 'root',
    direction: null,
    format: '' as const,
    indent: 0,
    version: 1,
    children: [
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

const home: Record<Language, { title: string; body: string; contact: string }> = {
  en: { title: 'First page', body: 'Neutral text.', contact: 'Contact' },
  de: { title: 'Erste Seite', body: 'Neutraler Text.', contact: 'Kontakt' },
  zh: { title: '第一頁', body: '中性文字。', contact: '聯絡' },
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

// Neutral content: the first page with a form in three languages, and a page in English alone. Nothing about Ester.
export async function fill(payload: Payload) {
  const everything = { where: { id: { exists: true } }, ...shared }
  await payload.delete({ collection: 'pages', locale: 'en', ...everything })
  await payload.delete({ collection: 'form-submissions', ...everything })
  await payload.delete({ collection: 'forms', locale: 'en', ...everything })

  await payload.updateGlobal({
    slug: 'site',
    data: {
      name: 'A name',
      email: 'site@example.com',
      links: [{ label: 'A link', url: 'https://example.com' }],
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

  const page = (language: Language): Pick<Page, 'title' | 'sections' | '_status'> => ({
    title: home[language].title,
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
    data: { title: 'English alone', slug: 'english-alone', _status: 'published' } as Page,
    locale: 'en',
    ...shared,
  })
}
