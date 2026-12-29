import { handleEndpoints, type Payload } from 'payload'

import { content, type Language, languages } from './content'

type Node = Record<string, unknown>

const text = (words: string, format = 0): Node => ({
  type: 'text',
  text: words,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const element = (type: string, children: Node[], more: Node = {}): Node => ({
  type,
  children,
  direction: null,
  format: '',
  indent: 0,
  version: 1,
  ...more,
})
const root = (children: Node[]) => ({ root: element('root', children) })

// Running text as the editor stores it, under a heading where one is given.
export const lexical = (words: string, heading?: string) =>
  root([
    ...(heading ? [element('heading', [text(heading)], { tag: 'h2' })] : []),
    element('paragraph', [text(words)], { textFormat: 0, textStyle: '' }),
  ])

// A block within running text, with the id the editor gives each one.
const inline = (blockType: string, fields: Node = {}, at = 0): Node => ({
  type: 'block',
  version: 2,
  format: '',
  fields: {
    id: `${blockType.padEnd(12, '0')}${String(at).padStart(12, '0')}`,
    blockName: '',
    blockType,
    ...fields,
  },
})

// The smallest picture there is.
const dot =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII='

// The user an agent works as: a content user with a key, made beside the first admin.
export const agentKey = 'a-local-api-key-for-the-fixture-agent'
const agentEmail = 'fixture-agent@example.com'

type Answer = {
  result?: { content?: { text: string }[]; isError?: boolean; structuredContent?: Node }
  error?: { message: string }
}

// One tool of the MCP endpoint, called as a client does it; a refusal stops the fill with what it said.
export const agent = (payload: Payload, key = agentKey) => {
  const post = (path: string, init: RequestInit) =>
    handleEndpoints({
      config: payload.config,
      request: new Request(`http://localhost:3000/api${path}`, init),
    })
  const call = async (name: string, args: object): Promise<Answer> => {
    const response = await post('/mcp', {
      method: 'POST',
      headers: {
        Accept: 'application/json, text/event-stream',
        Authorization: `users API-Key ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: { name, arguments: args },
      }),
    })
    return response.json()
  }
  const said = (answer: Answer) => (answer.result?.content ?? []).map((one) => one.text).join('\n')
  const must = async (name: string, args: object) => {
    const answer = await call(name, args)
    if (!answer.result || answer.result.isError)
      throw new Error(`${name}: ${answer.error?.message ?? said(answer)}`)
    return answer
  }
  // The JSON of a read: the text after the first brace.
  const read = async <T = Node>(name: string, args: object): Promise<T> => {
    const words = said(await must(name, args))
    return JSON.parse(words.slice(words.indexOf('{'), words.lastIndexOf('}') + 1))
  }
  const create = async (
    slug: string,
    locale: Language,
    data: Node,
    { file, ...more }: { draft?: boolean; file?: Node } = {},
  ) => {
    const answer = await must('createDocuments', {
      slug,
      locale,
      documents: [{ data, file }],
      ...more,
    })
    const { docs, errors } = answer.result!.structuredContent as {
      docs: { id: number }[]
      errors: unknown[]
    }
    if (errors.length) throw new Error(`createDocuments ${slug}: ${said(answer)}`)
    return docs[0].id
  }
  const update = (slug: string, id: number, locale: Language, data: Node, more: object = {}) =>
    must('updateDocument', { slug, id, locale, data, ...more })
  return { call, create, must, post, read, said, update }
}

// The admin first, since the first user of an empty database is always the admin, then the agent's user.
async function users(payload: Payload) {
  const shared = { depth: 0, fallbackLocale: false, locale: 'en', overrideAccess: true } as const
  if (!(await payload.count({ collection: 'users', ...shared })).totalDocs)
    await payload.create({
      collection: 'users',
      data: {
        email: process.env.ADMIN_EMAIL || 'admin@example.com',
        password: process.env.ADMIN_PASSWORD || 'a-local-admin-password',
        role: 'admin',
      },
      draft: false,
      ...shared,
    })
  await payload.delete({ collection: 'users', where: { email: { equals: agentEmail } }, ...shared })
  await payload.create({
    collection: 'users',
    data: {
      email: agentEmail,
      password: agentKey,
      role: 'content',
      apiKey: agentKey,
    },
    draft: false,
    ...shared,
  })
}

// Pictures with every kind of words: a caption, a title with a link to another host, a screenshot with a link to this
// site, and none.
const plates = (language: Language, count: number, ids: { picture: number; second: number }) => {
  const t = content[language]
  return [
    { picture: ids.picture, text: t.note },
    {
      picture: ids.second,
      title: t.case,
      text: t.words,
      link: { label: t.link, url: 'https://example.com' },
    },
    {
      picture: ids.picture,
      whole: true,
      phonePicture: ids.second,
      link: { label: t.button, url: '/' },
    },
    { picture: ids.second },
    { picture: ids.picture, whole: true, text: t.words },
  ].slice(0, count)
}

// Every block of a page with a hero, with as many items as break a pattern of two or four; a fact follows a title,
// so it stands on its own page.
const every = (
  language: Language,
  ids: { picture: number; second: number; form: number; page: number },
) => {
  const t = content[language]
  const { picture, second } = ids
  const many = <T>(count: number, one: (at: number) => T) =>
    Array.from({ length: count }, (_, at) => one(at))
  const body = root([
    element('heading', [text(t.parts[0])], { tag: 'h2' }),
    element('paragraph', [text(t.words, 1), text(' '), text(t.words, 2)], {
      textFormat: 0,
      textStyle: '',
    }),
    element('heading', [text(t.note)], { tag: 'h3' }),
    element(
      'list',
      [
        element('listitem', [text(t.words)], { value: 1 }),
        element('listitem', [text(t.note)], { value: 2 }),
      ],
      { listType: 'bullet', tag: 'ul', start: 1 },
    ),
    element('quote', [text(t.words)]),
    element(
      'paragraph',
      [
        element('link', [text(t.link)], {
          version: 3,
          fields: {
            linkType: 'internal',
            doc: { relationTo: 'pages', value: ids.page },
            newTab: false,
          },
        }),
        text(' '),
        element('link', [text(t.button)], {
          version: 3,
          fields: { linkType: 'custom', url: 'https://example.com', newTab: false },
        }),
      ],
      { textFormat: 0, textStyle: '' },
    ),
    inline('credits', {
      items: [
        { picture: second, facts: [{ label: t.note, text: t.words, url: 'https://example.com' }] },
      ],
    }),
  ])
  return [
    {
      blockType: 'hero',
      heading: `${t.every}\n${t.note}`,
      text: t.words,
      note: t.note,
      button: { label: t.button, url: '/#topics' },
      picture,
      subject: { x: 40, top: 10, height: 30 },
      sky: second,
    },
    {
      blockType: 'topics',
      anchor: 'topics',
      heading: t.headings.topics,
      items: many(3, (at) => ({
        title: `${t.headings.topics} ${at}`,
        text: t.words,
        figure: ['12', 'Donaudampfschiff', '氣候風險'][at],
      })),
    },
    {
      blockType: 'areas',
      anchor: 'areas',
      heading: t.headings.areas,
      items: many(3, (at) => ({
        title: `${t.headings.areas} ${at}`,
        result: t.note,
        text: `${t.words}\n\n${t.note}`,
        place: t.note,
        ...(at === 1 ? {} : { picture }),
      })),
    },
    {
      blockType: 'cases',
      anchor: 'cases',
      heading: t.headings.cases,
      items: many(7, (at) => ({
        title: `${t.case} ${at}`,
        text: t.words,
        url: '/',
        ...(at % 2 ? { picture } : {}),
      })),
    },
    {
      blockType: 'roles',
      anchor: 'roles',
      heading: t.headings.roles,
      text: t.words,
      items: many(6, (at) => ({
        word: ['Nachhaltigkeitsbeauftragte', '資深氣候風險顧問', 'Role'][at % 3],
        area: t.note,
        note: t.note,
        text: t.words,
        highlight: at === 1,
      })),
    },
    {
      blockType: 'lists',
      anchor: 'lists',
      heading: t.headings.lists,
      items: many(4, (at) => ({ title: `${t.headings.lists} ${at}`, lines: [t.words, t.note] })),
    },
    {
      blockType: 'entries',
      anchor: 'entries',
      heading: t.headings.entries,
      items: many(2, (at) => ({
        title: `${t.headings.entries} ${at}`,
        note: t.note,
        text: t.words,
      })),
    },
    {
      blockType: 'description',
      anchor: 'description',
      heading: t.headings.description,
      lead: t.words,
      text: `${t.words}\n\n${t.note}`,
      parts: many(4, (at) => ({ title: `${t.headings.description} ${at}`, text: t.words })),
      note: t.note,
    },
    {
      blockType: 'description',
      anchor: 'description-one',
      heading: t.note,
      text: t.words,
      parts: [{ title: t.parts[0], text: t.words }],
    },
    {
      blockType: 'description',
      anchor: 'description-none',
      heading: t.note,
      lead: t.words,
      note: t.note,
    },
    {
      blockType: 'passage',
      anchor: 'passage',
      heading: t.headings.passage,
      text: `${t.words}\n\n${t.note}`,
      picture,
      side: 'left',
      tone: '2',
    },
    {
      blockType: 'passage',
      anchor: 'passage-turned',
      heading: t.note,
      text: t.words,
      picture,
      whole: true,
      phonePicture: second,
      side: 'right',
      tone: '4',
    },
    {
      blockType: 'story',
      anchor: 'story',
      heading: t.headings.story,
      text: `${t.words}\n\n${t.note}`,
      picture,
      second,
      caption: t.note,
    },
    {
      blockType: 'pictures',
      anchor: 'pictures',
      heading: t.headings.pictures,
      flush: true,
      items: plates(language, 3, ids),
    },
    {
      blockType: 'smallPictures',
      anchor: 'small-pictures',
      heading: t.headings.smallPictures,
      text: t.words,
      items: plates(language, 5, ids),
    },
    {
      blockType: 'rail',
      anchor: 'rail',
      heading: t.headings.rail,
      items: many(3, (at) => ({
        picture,
        ...(at === 0 && { whole: true, phonePicture: second }),
        title: `${t.headings.rail} ${at}`,
        text: t.words,
        link: { label: `${t.headings.rail} ${at}`, url: at === 0 ? 'https://example.com' : '/' },
      })),
    },
    {
      blockType: 'stage',
      anchor: 'stage',
      items: many(3, (at) => ({
        picture: at === 1 ? second : picture,
        title: `${t.job} ${at}`,
        text: many(at + 1, () => t.words).join(' '),
        link: { label: `${t.job} ${at}`, url: at === 0 ? 'https://example.com' : '/' },
      })),
    },
    {
      blockType: 'answers',
      anchor: 'answers',
      items: many(2, (at) => ({ heading: `${t.note} ${at}`, text: t.words, large: at === 0 })),
    },
    { blockType: 'text', anchor: 'text', heading: t.note, picture, body },
    {
      blockType: 'text',
      contents: true,
      body: root([
        element('heading', [text(t.parts[1])], { tag: 'h2' }),
        element('paragraph', [text(t.words)], { textFormat: 0, textStyle: '' }),
        inline('cookies', {}, 1),
      ]),
    },
    {
      blockType: 'form',
      anchor: 'form',
      heading: t.headings.form,
      text: t.words,
      picture,
      form: ids.form,
    },
    { blockType: 'next', title: t.headings.next, note: t.note, url: '/', picture },
    { blockType: 'call', heading: t.headings.call, button: { label: t.button, url: '/' } },
    {
      blockType: 'closing',
      heading: t.name,
      picture,
      turning: { picture: second, x: 40, y: 30, axis: 10, squash: 80 },
    },
  ]
}

// Neutral content in three languages, written over the MCP alone with a content user's key, as an agent writes it;
// only the clearing and the users go past it, since the MCP deletes nothing and makes no user.
export async function fill(payload: Payload) {
  const everything = { where: { id: { exists: true } }, depth: 0, overrideAccess: true } as const
  await payload.delete({ collection: 'pages', locale: 'en', ...everything })
  await payload.delete({ collection: 'form-submissions', ...everything })
  await payload.delete({ collection: 'media', locale: 'en', ...everything })
  await payload.delete({ collection: 'forms', locale: 'en', ...everything })
  await users(payload)
  const { create, must, post, read, update } = agent(payload)

  // Pictures: one sent inline, one by the way for files too large for that, each described in every language.
  const picture = await create(
    'media',
    'en',
    { alt: 'A dot', credit: 'A neutral credit', focalX: 30, focalY: 70 },
    {
      file: { source: 'base64', name: 'dot.png', mimeType: 'image/png', data: dot },
    },
  )
  const bytes = Buffer.from(dot, 'base64')
  const { instructions } = (
    await must('getUploadInstructions', {
      slug: 'media',
      filename: 'second.png',
      filesize: bytes.length,
      mimeType: 'image/png',
    })
  ).result!.structuredContent as {
    instructions: { file: Node; request: { url: string; headers: Record<string, string> } }
  }
  const sent = await post(instructions.request.url.replace(/^\/api/, ''), {
    method: 'PUT',
    headers: instructions.request.headers,
    body: bytes,
  })
  if (sent.status !== 204) throw new Error(`The upload answered ${sent.status}.`)
  const second = await create(
    'media',
    'en',
    { alt: 'A second dot' },
    {
      file: { source: 'uploadReference', file: instructions.file },
    },
  )
  for (const locale of ['de', 'zh'] as const) {
    await update('media', picture, locale, { alt: content[locale].note })
    await update('media', second, locale, { alt: content[locale].words })
  }

  // Forms: their rows are made in English, and the other languages change only their words.
  const contactFields = (language: Language) => [
    { blockType: 'email', name: 'email', label: content[language].labels.email, required: true },
    {
      blockType: 'textarea',
      name: 'message',
      label: content[language].labels.message,
      required: true,
    },
  ]
  const contact = await create('forms', 'en', {
    title: content.en.contact,
    submitButtonLabel: content.en.send,
    fields: contactFields('en'),
  })
  const allFields = (language: Language) => {
    const { labels, options } = content[language]
    // A field of every kind, each of which has to be filled in.
    return [
      { blockType: 'text', name: 'name', label: labels.text, width: 50, required: true },
      { blockType: 'email', name: 'email', label: labels.email, width: 50, required: true },
      { blockType: 'textarea', name: 'message', label: labels.message, required: true },
      {
        blockType: 'select',
        name: 'subject',
        label: labels.select,
        required: true,
        options: options.map((label, at) => ({ label, value: `subject-${at}` })),
      },
      { blockType: 'checkbox', name: 'copy', label: labels.checkbox, required: true },
    ]
  }
  const form = await create('forms', 'en', {
    title: content.en.every,
    submitButtonLabel: content.en.send,
    fields: allFields('en'),
  })
  for (const locale of ['de', 'zh'] as const) {
    // Each row is known by its name, so it keeps its words in the other languages.
    await update('forms', form, locale, {
      submitButtonLabel: content[locale].send,
      fields: allFields(locale),
    })
    await update('forms', contact, locale, {
      submitButtonLabel: content[locale].send,
      fields: contactFields(locale),
    })
  }

  // Pages: English first as a draft, then published, then each language published on its own.
  const alone = await create('pages', 'en', {
    title: 'English alone',
    slug: 'english-alone',
    description: 'A page written in English alone.',
    _status: 'published',
    sections: ['rail', 'stage'].map((blockType) => ({
      blockType,
      anchor: blockType,
      items: [{ picture, title: content.en.note }],
    })),
  })
  const home = await create(
    'pages',
    'en',
    { title: content.en.home, slug: 'home' },
    { draft: true },
  )
  const titled = await create(
    'pages',
    'en',
    { title: content.en.title, slug: 'a-title' },
    { draft: true },
  )
  const all = await create(
    'pages',
    'en',
    { title: content.en.every, slug: 'every-block' },
    { draft: true },
  )
  // A page with every number of pictures.
  await create('pages', 'en', {
    title: content.en.headings.pictures,
    slug: 'pictures',
    description: 'A page of pictures.',
    _status: 'published',
    sections: [1, 2, 3, 4, 5].map((count) => ({
      blockType: 'pictures',
      anchor: `pictures-${count}`,
      items: plates('en', count, { picture, second }),
    })),
  })
  for (const locale of languages) {
    const t = content[locale]
    await update('pages', home, locale, {
      title: t.home,
      searchTitle: t.search.title,
      description: t.search.home,
      _status: 'published',
      sections: [
        { blockType: 'text', body: lexical(t.body) },
        { blockType: 'form', heading: t.contact, form: contact },
      ],
    })
    await update('pages', titled, locale, {
      title: t.title,
      searchTitle: t.search.heading,
      description: t.search.titled,
      image: picture,
      _status: 'published',
      sections: [
        { blockType: 'title', heading: t.title, tone: '1' },
        { blockType: 'fact', anchor: 'fact', figure: '1,000', text: t.words, picture },
      ],
    })
    await update('pages', all, locale, {
      title: t.every,
      description: t.search.every,
      image: second,
      _status: 'published',
      sections: every(locale, { picture, second, form, page: alone }),
    })
  }
  // A correction, published at once.
  await update('pages', titled, 'en', { title: `${content.en.title}.` })
  await update('pages', titled, 'en', { title: content.en.title })

  // Site: each language has a menu and a foot of its own.
  await must('updateGlobal', {
    slug: 'site',
    locale: 'en',
    data: {
      name: content.en.name,
      jobTitle: content.en.job,
      knowsLanguage: ['en', 'de', 'zh-Hant'],
      email: 'site@example.com',
      links: [{ label: 'A link', url: 'https://example.com' }],
      menu: [{ label: content.en.link, url: '/#form' }],
      foot: [{ label: 'A page', url: '/english-alone' }],
      privacy: alone,
      share: picture,
      mascot: { figure: picture, crumb: second, clouds: picture },
    },
  })
  for (const locale of ['de', 'zh'] as const)
    await must('updateGlobal', {
      slug: 'site',
      locale,
      data: {
        name: content[locale].name,
        jobTitle: content[locale].job,
        menu: [{ label: content[locale].link, url: '/#form' }],
        foot: [{ label: content[locale].note, url: '/english-alone' }],
      },
    })
}
