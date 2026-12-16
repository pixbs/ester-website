'use client'

import { useEffect } from 'react'

// What a link leads to, as a reader of paper can type it: a mail address, a number, or a web address without its scheme.
function address(url: URL) {
  const text =
    url.protocol === 'mailto:' || url.protocol === 'tel:'
      ? url.pathname
      : `${url.host.replace(/^www\./, '')}${url.pathname}${url.search}${url.hash}`.replace(
          /\/$/,
          '',
        )
  try {
    return decodeURI(text)
  } catch {
    return text
  }
}

// Paper cannot be clicked, so each link carries its address for the print rules of base.css, and a link to this page none.
function prepare() {
  const here = location.origin + location.pathname
  for (const link of document.querySelectorAll<HTMLAnchorElement>('main a[href]')) {
    if (!URL.canParse(link.href)) continue
    const url = new URL(link.href)
    if (url.origin + url.pathname === here) link.setAttribute('data-here', '')
    else if (link.textContent?.trim() !== address(url))
      link.setAttribute('data-address', address(url))
  }
}

// Again just before printing, since a sent form draws its links anew.
export function Paper() {
  useEffect(() => {
    prepare()
    addEventListener('beforeprint', prepare)
    return () => removeEventListener('beforeprint', prepare)
  }, [])
  return null
}
