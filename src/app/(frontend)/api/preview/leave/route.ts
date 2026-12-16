import { draftMode } from 'next/headers'
import { type NextRequest, NextResponse } from 'next/server'

import { getPublished } from '@/data/pages'
import { HOME, languages, toAddress } from '@/i18n/address'

// Turns draft mode off and opens what a guest sees at the address the editor was on, or the first page in its
// language where nothing is published there. The address is made here from a page, so none leads to another site.
export async function GET(request: NextRequest) {
  const draft = await draftMode()
  draft.disable()
  const parts = (request.nextUrl.searchParams.get('path') ?? '').split('/').filter(Boolean)
  const named = languages.find((one) => one === parts[0])
  const language = named ?? languages[0]
  const rest = named ? parts.slice(1) : parts
  const page = rest.length === 1 && rest[0] !== HOME && (await getPublished(language, rest[0]))
  const address = toAddress(language, page ? `/${page.slug}` : '/')
  return NextResponse.redirect(new URL(address, request.url), {
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  })
}
