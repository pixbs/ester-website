import type { MCPPluginConfig } from '@payloadcms/plugin-mcp'
import type { Block, Field, FlattenedField } from 'payload'

// How an agent writes, whatever it writes.
const writing = `How to write

- Ester is the owner of the site and speaks as "I". The reader is a manager or a C-level officer deciding whether to hire Ester.
- Plain words and short sentences. Say what was done and what it changed, with the number.
- Every fact comes from Ester. Never invent a figure, a client, a date or a quote, and never name a client.
- German uses "Sie". Chinese is Traditional Chinese as written in Taiwan.

Writing over MCP

- Every write names one language: locale "en", "de" or "zh", never "all", and never publishAllLocales. A German write publishes German only.
- Write English first, then the other languages section for section.
- A link to a page of the site is written without a language: /imprint, never /de/imprint.
- A field without a value is left out: a write refuses the null that a read shows.
- What a field or a block is for is in its description in the schema.
- An error names the field by its path, such as sections.2.items.0.title: correct that field and send the write again.

Rows shared by the languages

- The fields of a form and the options of a select are the same rows in every language; only their words are per language. Add, remove or reorder them in English. In German and Chinese send the same rows, with the same names and values in the same order, changing only their words.

Rich text

- Rich text is Lexical JSON: a root whose children are paragraphs, headings (tag h2 starts a part, h3 a smaller heading), lists and quotes, holding text nodes.
- A link to a page of this site: {"type":"link","version":3,"fields":{"linkType":"internal","doc":{"relationTo":"pages","value":<the page's id>},"newTab":false},"children":[<text nodes>]}. To another site: linkType "custom" and "url".
- A block within the text: {"type":"block","version":2,"format":"","fields":{"id":<24 new hexadecimal characters>,"blockName":"","blockType":<its slug>, ...its fields}}.

Pictures

- Each picture is a document of media, with alt in every language, credit where it is not Ester's own, and focalX and focalY: the point, in percent from the left and the top, that stays in view when the picture is cut.
- A file up to about 3 MB goes inline: file {"source":"base64"}.
- A larger one, such as an original photograph of 10 to 20 MB: getUploadInstructions with filename, filesize in bytes and mimeType, send the bytes as its answer says, then within the hour give createDocuments file {"source":"uploadReference","file":<the file of that answer>}.
- A file already online at the one host the site allows: file {"source":"externalURL","url":...}.
- A wrong file is replaced with updateDocument and a new file.

Publishing and taking back

- Pages have drafts: draft true saves without publishing, and data._status "published" publishes the language written.
- To take a language of a page off the site: updateDocument in that locale with data {"_status":"draft"} and without draft. Its words stay, to be published again.
- An earlier state comes back with findVersions (where parent equals the page's id), findVersionByID and restoreVersion. A restore brings back every language as it was then: pick a version that holds them all, or write the correction instead.
- Nothing is deleted over MCP. Media, forms, Site and Words keep no versions: correct them by writing again.`

// What an agent reads with a collection's schema: how to write, then that collection's own lines.
export const forAgents = (...lines: string[]) => [writing, lines.join('\n')].join('\n\n')

// What a block is for and what stands beside it, which an agent reads on the block in the schema.
const forAgentsOf = (block: Block): string | undefined => block.custom?.forAgents

// The part of the Lexical editor's config that names the blocks it holds.
type Lexical = {
  editorConfig?: {
    resolvedFeatureMap?: Map<string, { sanitizedServerFeatureProps?: { blocks?: Block[] } }>
  }
}

// The fields within a field or a block; the blocks of rich text are not flattened.
type Holder = { fields?: Field[]; flattenedFields?: FlattenedField[] }
const inner = (holder: Holder) => (holder.flattenedFields ?? holder.fields ?? []) as Field[]

// Every block a list of fields holds, also within rich text, keyed by its slug.
export const blocksIn = (fields: Field[], found = new Map<string, Block>()) => {
  for (const field of fields) {
    if (field.type === 'blocks')
      for (const block of field.blocks)
        if (typeof block === 'object' && !found.has(block.slug)) {
          found.set(block.slug, block)
          blocksIn(inner(block), found)
        }
    if (field.type === 'richText') {
      const editor = field.editor as Lexical | undefined
      const inline =
        editor?.editorConfig?.resolvedFeatureMap?.get('blocks')?.sanitizedServerFeatureProps?.blocks
      blocksIn([{ name: 'inline', type: 'blocks', blocks: inline ?? [] }], found)
    }
    if ('fields' in field || 'flattenedFields' in field) blocksIn(inner(field as Holder), found)
  }
  return found
}

// Puts each block's lines on that block in a schema.
const describe = (node: unknown, blocks: Map<string, Block>): void => {
  if (!node || typeof node !== 'object') return
  const object = node as Record<string, unknown> & {
    properties?: { blockType?: { const?: string } }
  }
  const block = blocks.get(object.properties?.blockType?.const ?? '')
  const lines = block && forAgentsOf(block)
  if (lines) object.description = lines
  for (const value of Object.values(object)) describe(value, blocks)
}

type Schema = { schema?: unknown }

const describeBlocks: NonNullable<
  NonNullable<MCPPluginConfig['hooks']>['afterToolCall']
>[number] = ({ input, req, response, toolName }) => {
  const content = response.structuredContent as Schema | undefined
  const slug = (input as { slug?: string } | undefined)?.slug ?? ''
  const collection = req.payload.collections[slug as 'pages']
  if (toolName !== 'getCollectionSchema' || !content?.schema || !collection) return response
  const before = JSON.stringify(content.schema)
  const schema = structuredClone(content.schema)
  describe(schema, blocksIn(collection.config.flattenedFields as Field[]))
  const [first, ...rest] = response.content
  return {
    ...response,
    content: [
      first.type === 'text'
        ? { ...first, text: first.text.replace(before, () => JSON.stringify(schema)) }
        : first,
      ...rest,
    ],
    structuredContent: { ...content, schema },
  }
}

type Instructions = {
  type: 'dispatch' | 'http'
  name?: string
  data?: { pathname?: string; token?: string }
  file: { mimeType: string }
  request?: { url: string }
}

// The step Payload names only for its own admin: how an agent itself sends the bytes.
export const uploadStep = (instructions: Instructions) => {
  const then = `Then, within the hour, give createDocuments or updateDocument file {"source":"uploadReference","file":<the "file" above>}.`
  if (instructions.type === 'http')
    return `Send the bytes with an HTTP PUT, with the headers above, to this site's own address followed by request.url, such as https://<the host of this MCP endpoint>${instructions.request?.url}. It answers 204. ${then}`
  if (instructions.name === 'uploadToVercelBlob')
    return `Send the bytes with an HTTP PUT to https://vercel.com/api/blob/?pathname=${encodeURIComponent(instructions.data?.pathname ?? '')}, with the headers "authorization: Bearer <data.token>", "x-api-version: 12", "x-vercel-blob-access: public" and "x-content-type: ${instructions.file.mimeType}". ${then}`
  return undefined
}

const explainUpload: typeof describeBlocks = ({ response, toolName }) => {
  const instructions = (response.structuredContent as { instructions?: Instructions } | undefined)
    ?.instructions
  const step = toolName === 'getUploadInstructions' && instructions && uploadStep(instructions)
  if (!step) return response
  const [first, ...rest] = response.content
  return {
    ...response,
    // Payload's last line names a step only its admin can take.
    content: [
      first.type === 'text' ? { ...first, text: first.text.replace(/[^\n]*$/, step) } : first,
      ...rest,
    ],
  }
}

// What a client reads when it connects, before any tool.
const start = `This server fills one website in English (en), German (de) and Traditional Chinese (zh).

1. getConfigInfo names what there is. Read getCollectionSchema of media, forms and pages, and getGlobalSchema of site and words, before writing them: each brings the rules for it.
2. Pictures first, into media; then the forms; then the pages, English first and published; then site, which holds the name, the links, the menu, the foot and the mascot. Words holds the words of the interface, and is written only to change one.
3. The page with the slug "home" is the first page, at /.`

// Every built-in tool by name; the MCP test fails if Payload adds one that these leave open.
const collectionOff = {
  count: false,
  countVersions: false,
  create: false,
  delete: false,
  duplicate: false,
  find: false,
  findDistinct: false,
  findVersionByID: false,
  findVersions: false,
  getCollectionSchema: false,
  getUploadInstructions: false,
  restoreVersion: false,
  update: false,
} as const
const globalOff = {
  countGlobalVersions: false,
  find: false,
  findGlobalVersionByID: false,
  findGlobalVersions: false,
  getGlobalSchema: false,
  restoreGlobalVersion: false,
  update: false,
} as const
const off = { tools: collectionOff }
const content = { tools: { delete: false } } as const

// Payload 4 exposes every collection and global by default: these three lose delete, Site and Words stay whole, and
// every other one is switched off by name.
export const mcp: MCPPluginConfig = {
  collections: {
    pages: content,
    media: content,
    forms: content,
    users: off,
    senders: off,
    'form-submissions': off,
    'payload-kv': off,
    'payload-jobs': off,
    'payload-locked-documents': off,
    'payload-preferences': off,
    'payload-migrations': off,
    'payload-llm-instructions': off,
  },
  globals: {
    'payload-jobs-stats': { tools: globalOff },
  },
  hooks: { afterToolCall: [describeBlocks, explainUpload] },
  mcp: { serverOptions: { options: { instructions: start } } },
  // An agent signs in with a user's API key alone.
  oauth: false,
}
