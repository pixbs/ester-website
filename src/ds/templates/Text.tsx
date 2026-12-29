import type {
  DefaultNodeTypes,
  SerializedBlockNode,
  SerializedHeadingNode,
} from '@payloadcms/richtext-lexical'
import { type JSXConvertersFunction, RichText } from '@payloadcms/richtext-lexical/react'

import { SettingsButton } from '@/consent/Settings'
import { HOME, type Language, toAddress, toHref } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'
import type { CookiesBlock, CreditsBlock, TextBlock } from '@/payload-types'

import { Picture, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Credits } from '../organisms/Credits'

type Nodes = DefaultNodeTypes | SerializedBlockNode<CookiesBlock | CreditsBlock>
type TextWords = Pick<Dictionary, 'consent' | 'contents'>

const plain = (node: object): string =>
  'text' in node
    ? String(node.text)
    : 'children' in node
      ? (node.children as object[]).map(plain).join('')
      : ''

const opens = (newTab?: boolean | null) =>
  newTab ? { rel: 'noopener noreferrer', target: '_blank' } : {}

// A link to a page that is not published leads to the first page, and a typed link stays in the language as in every other block.
const converters =
  (
    language: Language,
    words: TextWords,
    partId: (node: unknown) => string,
  ): JSXConvertersFunction<Nodes> =>
  ({ defaultConverters }) => ({
    ...defaultConverters,
    autolink: ({ node, nodesToJSX }) => (
      <a href={toHref(language, node.fields.url ?? '')} {...opens(node.fields.newTab)}>
        {nodesToJSX({ nodes: node.children })}
      </a>
    ),
    link: ({ node, nodesToJSX }) => {
      const { doc, linkType, newTab, url } = node.fields
      const page = doc?.value
      const slug = typeof page === 'object' && 'slug' in page ? page.slug : HOME
      const href =
        linkType === 'internal'
          ? toAddress(language, slug === HOME ? '/' : `/${slug}`)
          : toHref(language, url ?? '')
      return (
        <a href={href} {...opens(newTab)}>
          {nodesToJSX({ nodes: node.children })}
        </a>
      )
    },
    heading: ({ node, nodesToJSX }) => {
      const Tag = node.tag
      return (
        <Tag
          className={Tag === 'h2' ? 'title' : 'name'}
          id={Tag === 'h2' ? partId(node) : undefined}
        >
          {nodesToJSX({ nodes: node.children })}
        </Tag>
      )
    },
    blocks: {
      credits: ({ node }: { node: SerializedBlockNode<CreditsBlock> }) => (
        <Credits href={(url) => toHref(language, url)} items={node.fields.items} />
      ),
      cookies: () => <SettingsButton className="button">{words.consent.settings}</SettingsButton>,
    },
  })

// A draft may have no text yet.
const partsOf = (body: null | TextBlock['body']) =>
  (body?.root.children ?? []).filter(
    (node) => node.type === 'heading' && (node as unknown as SerializedHeadingNode).tag === 'h2',
  )

// What stands beside the text: the list of its parts where it asks for one and has some, else its picture.
export const besideOf = ({ body, contents, picture }: TextBlock) =>
  contents && partsOf(body).length > 0 ? 'contents' : uploaded(picture) ? 'picture' : null

// Running text, beside a picture or the list of its parts. Each heading of the second level starts a part.
export function Text(props: {
  language: Language
  section: TextBlock
  words: TextWords
  first?: boolean
}) {
  const { language, section, words, first } = props
  const { anchor, body, heading, picture } = section
  const parts = partsOf(body)
  // A page may hold several texts, so a part is named after its own.
  const partId = (node: unknown) => `part-${section.id}-${(parts as unknown[]).indexOf(node) + 1}`
  const beside = besideOf(section)
  return (
    <section
      className="block text"
      data-pad
      data-plain={beside ? undefined : true}
      id={anchor ?? undefined}
    >
      {beside === 'contents' && (
        <nav aria-label={words.contents} className="text__contents lead">
          {parts.map((part, at) => (
            <div key={at}>
              <a className="link" href={`#${partId(part)}`}>
                {plain(part)}
              </a>
            </div>
          ))}
        </nav>
      )}
      {beside === 'picture' && (
        <Picture
          first={first}
          frames={[
            // Heights are --h-3 at each width.
            { below: 860, width: 100, height: 61.8 },
            { width: 38, height: 38.2 },
          ]}
          picture={picture}
        />
      )}
      <div className="text__body">
        {heading && <Words>{heading}</Words>}
        {body && (
          <RichText
            className="prose"
            converters={converters(language, words, partId)}
            data={body}
          />
        )}
      </div>
    </section>
  )
}
