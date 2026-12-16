'use client'

import { useEffect } from 'react'

// What a link leads to, as a reader of paper can type it: a mail address, a number, or a web address without its scheme.
const address = (url: URL) =>
  url.protocol === 'mailto:' || url.protocol === 'tel:'
    ? decodeURIComponent(url.pathname)
    : `${url.host.replace(/^www\./, '')}${url.pathname}${url.search}${url.hash}`.replace(/\/$/, '')

// Gives each link of a page the address that base.css writes after it in print, and marks a link to the same page,
// which paper leaves out. Just before printing it does so again for what has changed, and calls every picture in.
function prepare() {
  const here = location.origin + location.pathname
  for (const link of document.querySelectorAll<HTMLAnchorElement>('main a[href]')) {
    const url = new URL(link.href)
    if (url.origin + url.pathname === here) link.setAttribute('data-here', '')
    else if (link.textContent?.trim() !== address(url))
      link.setAttribute('data-address', address(url))
  }
}

export function Paper() {
  useEffect(() => {
    prepare()
    const before = () => {
      prepare()
      for (const image of document.querySelectorAll('img[loading="lazy"]'))
        image.setAttribute('loading', 'eager')
    }
    addEventListener('beforeprint', before)
    return () => removeEventListener('beforeprint', before)
  }, [])
  return null
}
