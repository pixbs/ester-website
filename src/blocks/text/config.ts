import {
  BlockquoteFeature,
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

// Running text under a heading, holding only what the Text section draws.
export const Text: Block = {
  slug: 'text',
  interfaceName: 'TextBlock',
  fields: [
    { name: 'heading', type: 'text' },
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: [
          ParagraphFeature(),
          HeadingFeature({ enabledHeadingSizes: ['h3', 'h4'] }),
          UnorderedListFeature(),
          OrderedListFeature(),
          BlockquoteFeature(),
          BoldFeature(),
          ItalicFeature(),
          LinkFeature({ enabledCollections: ['pages'] }),
          InlineToolbarFeature(),
        ],
      }),
    },
  ],
}
