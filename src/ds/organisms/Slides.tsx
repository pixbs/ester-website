import type { ReactNode } from 'react'

import type { Dictionary } from '@/i18n/en'

import { Pager } from '../molecules/Pager'

// A row of slides that scrolls sideways, and its pager, which one slide alone does not need. A slide comes in by moving,
// so only the first one arrives as other parts do.
export function Slides(props: {
  children: ReactNode
  count: number
  words: Dictionary['slides']
  label?: null | string
}) {
  const { children, count, words, label } = props
  return (
    <>
      <ul aria-label={label || words.label} className="slides" tabIndex={count > 1 ? 0 : undefined}>
        {children}
      </ul>
      {count > 1 && <Pager count={count} words={words} />}
    </>
  )
}
