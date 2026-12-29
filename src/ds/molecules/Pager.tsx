import type { Dictionary } from '@/i18n/en'

// Off, an arrow still holds the focus: whoever reaches the end with the keyboard is not thrown out of the row.
function Arrow(props: { label: string; off: boolean; onClick: () => void; back?: boolean }) {
  return (
    <button
      aria-disabled={props.off || undefined}
      aria-label={props.label}
      className="arrow"
      onClick={props.onClick}
      type="button"
    >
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

// Which slide shows, and the ways to the one before and after. One slide alone needs none.
export function Pager(props: {
  at: number
  count: number
  move: (by: number) => void
  words: Dictionary['slides']
}) {
  const { at, count, move, words } = props
  if (count < 2) return null
  return (
    <div className="pager">
      <p aria-live="polite" className="role">
        {at + 1} / {count}
      </p>
      <div className="pager__arrows">
        <Arrow back label={words.back} off={at === 0} onClick={() => move(-1)} />
        <Arrow label={words.on} off={at === count - 1} onClick={() => move(1)} />
      </div>
    </div>
  )
}
