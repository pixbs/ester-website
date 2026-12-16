import {
  BlockquoteFeature,
  BlocksFeature,
  BoldFeature,
  HeadingFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  lexicalEditor,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
} from '@payloadcms/richtext-lexical'
import type { Block } from 'payload'

import { Cookies } from '@/blocks/cookies/config'
import { Credits } from '@/blocks/credits/config'
import { anchor, heading, picture, preview } from '@/fields/block'

// Running text beside a picture or the list of its parts, holding only what the Text template draws.
export const Text: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  custom: {
    forAgents:
      'Running text with headings, lists, quotes and links, beside a picture or beside the list of its parts. It may hold credits for pictures and the button for the cookie settings, as on a page on privacy.',
  },
  admin: preview('text'),
  fields: [
    heading,
    anchor,
    {
      name: 'contents',
      type: 'checkbox',
      admin: { description: 'Lists the headings of the text beside it, in place of the picture.' },
    },
    picture(),
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h2', 'h3'] }),
          UnorderedListFeature(),
          OrderedListFeature(),
          BlockquoteFeature(),
          BoldFeature(),
          ItalicFeature(),
          LinkFeature({ enabledCollections: ['pages'] }),
          BlocksFeature({ blocks: [Credits, Cookies] }),
          InlineToolbarFeature(),
        ],
      }),
    },
  ],
}
