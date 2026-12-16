'use client'

import { usePathname } from 'next/navigation'

import type { Dictionary } from '@/i18n/en'

// The line that tells an editor drafts are shown, with the way back to the page a guest sees at this address.
export function Draft({ words }: { words: Dictionary['draft'] }) {
  const path = usePathname()
  return (
    <aside className="draft">
      <p>{words.text}</p>
      <a className="link" href={`/api/preview/leave?path=${encodeURIComponent(path)}`}>
        {words.leave}
      </a>
    </aside>
  )
}
