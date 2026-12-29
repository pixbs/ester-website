import type { Dictionary } from '@/i18n/en'

import { Paging } from './Paging'

function Arrow(props: { label: string; back?: boolean }) {
  return (
    <button aria-disabled={props.back} aria-label={props.label} className="arrow" type="button">
      <svg aria-hidden fill="none" viewBox="0 0 24 24">
        <path
          d={props.back ? 'M21 12H4M11 4.5L3.5 12L11 19.5' : 'M3 12H20M13 4.5L20.5 12L13 19.5'}
          stroke="currentColor"
          strokeWidth="3"
        />
      </svg>
    </button>
  )
}

// Which slide shows, and the ways to the one before and after, as they stand at the first slide.
export function Pager(props: { count: number; words: Dictionary['slides'] }) {
  const { count, words } = props
  return (
    <Paging>
      <p aria-live="polite" className="role">{`1 / ${count}`}</p>
      <div className="pager__arrows">
        <Arrow back label={words.back} />
        <Arrow label={words.on} />
      </div>
    </Paging>
  )
}
