import type { CollectionConfig, TextareaFieldValidation } from 'payload'
import { textarea } from 'payload/shared'

import { signedIn, signedInOrPublished } from '@/access'
import { Answers } from '@/blocks/answers/config'
import { Areas } from '@/blocks/areas/config'
import { Call } from '@/blocks/call/config'
import { Cases } from '@/blocks/cases/config'
import { Closing } from '@/blocks/closing/config'
import { Description } from '@/blocks/description/config'
import { Entries } from '@/blocks/entries/config'
import { Fact } from '@/blocks/fact/config'
import { Form } from '@/blocks/form/config'
import { Hero } from '@/blocks/hero/config'
import { Lists } from '@/blocks/lists/config'
import { Next } from '@/blocks/next/config'
import { Passage } from '@/blocks/passage/config'
import { Pictures } from '@/blocks/pictures/config'
import { Rail } from '@/blocks/rail/config'
import { Roles } from '@/blocks/roles/config'
import { SmallPictures } from '@/blocks/smallPictures/config'
import { Stage } from '@/blocks/stage/config'
import { Story } from '@/blocks/story/config'
import { Text } from '@/blocks/text/config'
import { Title } from '@/blocks/title/config'
import { Topics } from '@/blocks/topics/config'
import { noteDraft, revalidateChange, revalidateDelete } from '@/hooks/revalidate'
import { HOME, languages, origin, system } from '@/i18n/address'
import { forAgents } from '@/mcp'

// A page is published in a language only with a description in it, and the answer names that language, which Payload
// sets for each one it checks, also when it publishes all at once.
const description: TextareaFieldValidation = (value, options) => {
  const { data, req } = options
  if ((data as { _status?: string })._status === 'published' && !value?.trim()) {
    const where = req.locale && req.locale !== 'all' ? ` with locale "${req.locale}"` : ''
    return `Needed to publish: write the description${where} first.`
  }
  return textarea(value, options)
}

// The names a page's address may not take: the language codes and the site's own routes.
const reserved: string[] = [...languages, ...system]

// Where someone signed in sees the latest draft of a page, as the admin copies it and an agent hands it on.
const preview = new URL('/api/preview', origin()).href

const draftOf = (slug: string, locale: string) => `?${new URLSearchParams({ locale, slug })}`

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
    preview: (doc, { locale }) =>
      typeof doc.slug === 'string' ? preview + draftOf(doc.slug, locale) : null,
    livePreview: {
      // The panel is offered once the page has something to show: a slug, and a title in this language or in English,
      // which stands in for it. Its address is relative, so the panel is always of the admin's own origin.
      url: async ({ data, locale, req }) => {
        if (!data.slug) return null
        const written =
          data.title ||
          (
            await req.payload.findByID({
              id: data.id,
              collection: 'pages',
              depth: 0,
              disableErrors: true,
              draft: true,
              fallbackLocale: false,
              locale: languages[0],
              overrideAccess: false,
              select: { title: true },
              user: req.user,
            })
          )?.title
        return written ? `/api/preview${draftOf(data.slug, locale.code)}` : null
      },
    },
  },
  authorship: false,
  llmInstructions: forAgents(
    'Pages',
    '',
    `- The page with the slug "${HOME}" is the first page, at /.`,
    '- A page starts with a hero or a title block; without one its title is shown. A fact follows a title.',
    '- Use each block for what its name says, and leave out what there is no fact for.',
    '- searchTitle and description are for search results and shared links: no two pages share either, in any language. The first page needs a searchTitle, or its title in results is the bare name.',
    `- After a write, hand the owner the address of the draft: ${preview}?locale={locale}&slug={slug}, with the locale written and the page's slug. It opens for someone signed in alone.`,
  ),
  fields: [
    { name: 'title', type: 'text', localized: true, required: true },
    {
      name: 'sections',
      type: 'blocks',
      localized: true,
      labels: { singular: 'Section', plural: 'Sections' },
      blocks: [
        Hero,
        Title,
        Topics,
        Areas,
        Cases,
        Roles,
        Lists,
        Entries,
        Description,
        Passage,
        Story,
        Pictures,
        SmallPictures,
        Fact,
        Rail,
        Stage,
        Answers,
        Text,
        Form,
        Next,
        Call,
        Closing,
      ],
    },
    {
      name: 'searchTitle',
      type: 'text',
      localized: true,
      maxLength: 70,
      admin: {
        description:
          'The whole title in search results and shared links, about 60 characters. Without it: the title and the name of the site.',
      },
    },
    {
      name: 'description',
      type: 'textarea',
      localized: true,
      maxLength: 160,
      validate: description,
      admin: {
        description:
          'For search results and shared links: up to 160 characters, needed to publish.',
      },
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'For shared links, cut to 1200 by 630. Without it: the picture of Site.',
      },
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
  // The panel follows each save, so a pause of 375 ms saves, as Payload's docs set it for a live preview, and not 800.
  versions: { drafts: { autosave: { interval: 375 } }, maxPerDoc: 100 },
}
