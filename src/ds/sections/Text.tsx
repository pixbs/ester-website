import {
  type JSXConvertersFunction,
  LinkJSXConverter,
  RichText,
} from '@payloadcms/richtext-lexical/react'

import { HOME, type Language, toAddress } from '@/i18n/address'
import type { TextBlock } from '@/payload-types'

// A link to a page that is not published leads to the first page.
const converters =
  (language: Language): JSXConvertersFunction =>
  ({ defaultConverters }) => ({
    ...defaultConverters,
    ...LinkJSXConverter({
      internalDocToHref: ({ linkNode }) => {
        const page = linkNode.fields.doc?.value
        const slug = typeof page === 'object' && 'slug' in page ? page.slug : HOME
        return toAddress(language, slug === HOME ? '/' : `/${slug}`)
      },
    }),
  })

export function Text({ language, section }: { language: Language; section: TextBlock }) {
  return (
    <section className="section">
      {section.heading && <h2 className="heading">{section.heading}</h2>}
      <RichText converters={converters(language)} data={section.body} />
    </section>
  )
}
