import { type NextRequest, NextResponse } from 'next/server'

import { fromAddress, toRoute } from './i18n/address'

// Every language has its own segment inside the app, and English has none in its address.
export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  // A file's address has a dot, and stands outside the languages.
  if (url.pathname.includes('.')) return NextResponse.next()

  const { language, path } = fromAddress(url.pathname)
  url.pathname = toRoute(language, path)
  return NextResponse.rewrite(url)
}

export const config = {
  // Payload's routes, the framework's files and what forms post to pass untouched.
  matcher: ['/((?!(?:api|admin|_next|send)(?:/|$)).*)'],
}
