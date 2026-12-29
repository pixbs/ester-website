'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { useRouter } from 'next/navigation'
import { useEffect, useSyncExternalStore } from 'react'

import { Draft } from '@/ds/templates/Draft'
import type { Dictionary } from '@/i18n/en'

// What an edit draws while the page is open stands at once and works, as it does on a page that loads with it.
function settle(records: MutationRecord[], drawn: MutationObserver) {
  const changed = records.flatMap(({ addedNodes, removedNodes }) => [
    ...addedNodes,
    ...removedNodes,
  ])
  if (!changed.some((node) => node instanceof Element)) return
  // A new part would wait unseen for its arrival, and a moved one would arrive again.
  document.documentElement.removeAttribute('data-motion')
  // The browser never runs a script React draws after the load, so a copy of it runs in its place.
  for (const script of document.querySelectorAll<HTMLScriptElement>('main .pager > script')) {
    const copy = document.createElement('script')
    copy.text = script.text
    script.after(copy)
    copy.remove()
    // It starts at the first slide, where the row may stand at another, unless the panel is hidden and has no width.
    const row = script.parentElement!.previousElementSibling!
    if (row.scrollWidth) row.dispatchEvent(new Event('scroll'))
  }
  drawn.takeRecords()
}

// Payload's listener: after each save the server draws the page anew, and the browser changes what differs.
function Live() {
  const { refresh } = useRouter()
  useEffect(() => {
    const main = document.querySelector('main')
    if (!main) return
    const drawn = new MutationObserver(settle)
    drawn.observe(main, { childList: true, subtree: true })
    return () => drawn.disconnect()
  }, [])
  return <RefreshRouteOnSave refresh={refresh} serverURL={location.origin} />
}

const never = () => () => {}

// Beside the fields the panel itself says that this is a draft, and a line would cover the page.
export default function Editor({ words }: { words: Dictionary['draft'] }) {
  const inBrowser = useSyncExternalStore(
    never,
    () => true,
    () => false,
  )
  if (!inBrowser) return null
  const inPanel = window.parent !== window
  return (
    <>
      {!inPanel && <Draft words={words} />}
      {(inPanel || window.opener) && <Live />}
    </>
  )
}
