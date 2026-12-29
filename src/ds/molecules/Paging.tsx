'use client'

import type { ReactNode } from 'react'

// Moves the row before the pager. Where the row is scrolled to is the only truth about which slide shows, so a finger,
// the arrow keys, which the browser snaps by itself, and the arrows never disagree.
const page = (pager: HTMLElement | null) => {
  if (!pager) return
  const row = pager.previousElementSibling as HTMLElement
  const slides = row.children
  const [back, on] = pager.querySelectorAll('button')
  // Close enough to the way from slide to slide, as the row comes to rest at the nearest one.
  const step = () => row.scrollWidth / slides.length
  let at = -1
  // The slide an arrow is still gliding to, so a second quick press counts from there.
  let goal = -1
  const follow = () => {
    const shown = Math.round(row.scrollLeft / step())
    if (shown === goal) goal = -1
    if (shown === at) return
    at = shown
    pager.firstChild!.textContent = `${at + 1} / ${slides.length}`
    // Off, an arrow still holds the focus: whoever reaches the end with the keyboard is not thrown out of the row.
    back.ariaDisabled = at ? null : 'true'
    on.ariaDisabled = slides[at + 1] ? null : 'true'
    // Only the slide that shows is on the way of the Tab key, and a link that moves away hands its focus to the row, so
    // the focus is never where nobody looks.
    for (const link of row.querySelectorAll('a')) {
      link.tabIndex = slides[at].contains(link) ? 0 : -1
      if (link.tabIndex && link === document.activeElement) row.focus({ preventScroll: true })
    }
  }
  const move = (by: number) => {
    const next = (goal < 0 ? at : goal) + by
    if (slides[next]) row.scrollTo({ left: (goal = next) * step() })
  }
  back.onclick = () => move(-1)
  on.onclick = () => move(1)
  row.onscroll = follow
  row.onscrollend = () => {
    goal = -1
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
