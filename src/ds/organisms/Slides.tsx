'use client'

import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from 'react'

import type { Dictionary } from '@/i18n/en'

import { Pager } from '../molecules/Pager'

// How far the row is scrolled when each slide stands at its start; the last one stops where the row ends.
const placesIn = (row: HTMLElement) => {
  const slides = [...row.children] as HTMLElement[]
  const end = row.scrollWidth - row.clientWidth
  return slides.map((one) => Math.min(one.offsetLeft - slides[0].offsetLeft, end))
}

const shownIn = (row: HTMLElement) => {
  const away = placesIn(row).map((place) => Math.abs(place - row.scrollLeft))
  return away.indexOf(Math.min(...away))
}

const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1 }

// A row of slides that scrolls sideways, and its pager. Where the row is scrolled to is the only truth about which slide
// shows, so a finger, the keyboard and the arrows never disagree.
export function Slides(props: {
  children: ReactNode
  count: number
  words: Dictionary['slides']
  label?: null | string
}) {
  const { children, count, words, label } = props
  const ref = useRef<HTMLUListElement>(null)
  // The slide an arrow is still gliding to, so a second quick press counts from there.
  const goal = useRef<null | number>(null)
  const [at, setAt] = useState(0)
  const follow = () => {
    if (!ref.current) return
    const shown = shownIn(ref.current)
    if (shown === goal.current) goal.current = null
    setAt(shown)
  }
  const move = (by: number) => {
    const row = ref.current
    if (!row) return
    const next = (goal.current ?? shownIn(row)) + by
    const left = placesIn(row)[next]
    if (left === undefined) return
    goal.current = next
    row.scrollTo({ left })
  }
  // The browser may bring a page back with its rows scrolled.
  useEffect(follow, [])
  // Only the slide that shows is on the way of the Tab key, and a link that moves away hands its focus to the row, so
  // the focus is never where nobody looks.
  useEffect(() => {
    const row = ref.current
    for (const [place, slide] of [...(row?.children ?? [])].entries())
      for (const link of slide.querySelectorAll('a')) {
        link.tabIndex = place === at ? 0 : -1
        if (place !== at && link === document.activeElement) row?.focus({ preventScroll: true })
      }
  }, [at])
  const press = (event: KeyboardEvent) => {
    const by = steps[event.key]
    if (!by || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    move(by)
  }
  return (
    <>
      <ul
        aria-label={label || words.label}
        className="slides"
        onKeyDown={press}
        onScroll={follow}
        onScrollEnd={() => {
          goal.current = null
        }}
        ref={ref}
        tabIndex={count > 1 ? 0 : undefined}
      >
        {children}
      </ul>
      <Pager at={at} count={count} move={move} words={words} />
    </>
  )
}
