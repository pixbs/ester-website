'use client'

import type { ReactNode } from 'react'

// Moves the row before the pager. Where the row is scrolled to is the only truth about which slide shows, so a finger,
// the keyboard and the arrows never disagree.
const page = (pager: HTMLElement | null) => {
  if (!pager) return
  const row = pager.previousElementSibling as HTMLElement
  const slides = row.children as HTMLCollectionOf<HTMLElement>
  const [back, on] = pager.querySelectorAll('button')
  // From one slide to the next; the last one stops where the row ends, which is less than half a slide short.
  const step = () => slides[1].offsetLeft - slides[0].offsetLeft
  let at = -1
  // The slide an arrow is still gliding to, so a second quick press counts from there.
  let goal: number | undefined
  const follow = () => {
    const shown = Math.round(row.scrollLeft / step())
    if (shown === goal) goal = undefined
    if (shown === at) return
    at = shown
    pager.firstChild!.textContent = `${at + 1} / ${slides.length}`
    // Off, an arrow still holds the focus: whoever reaches the end with the keyboard is not thrown out of the row.
    back.ariaDisabled = at ? null : 'true'
    on.ariaDisabled = slides[at + 1] ? null : 'true'
    // Only the slide that shows is on the way of the Tab key, and a link that moves away hands its focus to the row, so
    // the focus is never where nobody looks.
    for (const link of row.querySelectorAll('a')) {
      const away = !slides[at].contains(link)
      link.tabIndex = away ? -1 : 0
      if (away && link === document.activeElement) row.focus({ preventScroll: true })
    }
  }
  const move = (by: number) => {
    const next = (goal ?? at) + by
    if (!slides[next]) return
    goal = next
    row.scrollTo({ left: next * step() })
  }
  back.onclick = () => move(-1)
  on.onclick = () => move(1)
  row.onscroll = follow
  row.onscrollend = () => {
    goal = undefined
  }
  row.onkeydown = (event) => {
    const by = { ArrowLeft: -1, ArrowRight: 1 }[event.key]
    if (!by || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    event.preventDefault()
    move(by)
  }
  // The browser may bring a page back with its rows scrolled.
  follow()
}

export function Paging(props: { children: ReactNode }) {
  return (
    <div className="pager" ref={page}>
      {props.children}
    </div>
  )
}
