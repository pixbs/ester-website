import { draftMode } from 'next/headers'
import { type NextRequest, NextResponse } from 'next/server'

import { getPage, getUser } from '@/data/pages'
import { hasLanguage, HOME, toAddress } from '@/i18n/address'

// No answer of this address is kept by a cache or shown by a search engine.
const unlisted = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' }

// The admin's preview, and the address an agent hands on: it turns draft mode on for someone signed in and opens the
// page in its language, where they see the latest draft.
export async function GET(request: NextRequest) {
  const { pathname, search, searchParams } = request.nextUrl
  const locale = searchParams.get('locale') ?? ''
  const slug = searchParams.get('slug') ?? ''

  // Someone not signed in signs in first and comes back here.
  if (!(await getUser())) {
    const login = new URL('/admin/login', request.url)
    login.searchParams.set('redirect', pathname + search)
    return NextResponse.redirect(login, { headers: unlisted })
  }

  const draft = await draftMode()
  draft.enable()
  // The address is made from a page that exists, never from what the request says.
  const page = hasLanguage(locale) && (await getPage(locale, slug))
  if (!page) {
    draft.disable()
    return new NextResponse(null, { status: 404, headers: unlisted })
  }
  const address = toAddress(locale, page.slug === HOME ? '/' : `/${page.slug}`)
  return NextResponse.redirect(new URL(address, request.url), { headers: unlisted })
}
