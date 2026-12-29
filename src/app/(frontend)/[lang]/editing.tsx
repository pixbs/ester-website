'use client'

import { lazy, Suspense } from 'react'

import type { Dictionary } from '@/i18n/en'

const Editor = lazy(() => import('./editor'))

// Every page names what runs here, so the parts for an editor are a file of their own, which no visitor loads.
export function Editing({ words }: { words: Dictionary['draft'] }) {
  return (
    <Suspense>
      <Editor words={words} />
    </Suspense>
  )
}
