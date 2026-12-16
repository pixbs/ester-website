import type { MCPPluginConfig } from '@payloadcms/plugin-mcp'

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
- Rich text is Lexical JSON.
- A field without a value is left out: a write refuses the null that a read shows.
- Pictures up to about 3 MB go inline as base64; a larger one goes by externalURL from the allowed host.`

// What an agent reads with a collection's schema: how to write, then that collection's own lines.
export const forAgents = (...lines: string[]) => [writing, lines.join('\n')].join('\n\n')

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

// Payload 4 exposes every collection and global by default: these three lose delete, Site stays whole, and every
// other one is switched off by name.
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
  // An agent signs in with a user's API key alone.
  oauth: false,
}
