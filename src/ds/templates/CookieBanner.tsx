'use client'

import { type FocusEvent, type MouseEvent, type ReactNode, useEffect, useRef } from 'react'

import { focusBack } from '../atoms/focus'
import { Button } from '../molecules/Button'

// Asks for a yes at the foot of the window, where yes and no weigh the same.
export function CookieBanner(props: {
  children?: ReactNode
  label: string
  onAccept: () => void
  onDecline: () => void
  onSettings: () => void
  open: boolean
  text: string
  title: string
  words: { accept: string; decline: string; settings: string }
}) {
  const { open, words } = props
  const banner = useRef<HTMLElement>(null)
  const before = useRef<HTMLElement>(null)

  // While it is open, what focus reaches is scrolled clear of it, and the foot of the page can rise above it.
  useEffect(() => {
    const root = document.documentElement
    if (!open || !banner.current) return
    const observer = new ResizeObserver(([{ borderBoxSize }]) =>
      root.style.setProperty('--banner-room', `${borderBoxSize[0].blockSize}px`),
    )
    observer.observe(banner.current)
    return () => {
      observer.disconnect()
      root.style.removeProperty('--banner-room')
    }
  }, [open])

  const onFocus = ({ currentTarget, relatedTarget }: FocusEvent<HTMLElement>) => {
    if (relatedTarget instanceof HTMLElement && !currentTarget.contains(relatedTarget))
      before.current = relatedTarget
  }

  // An answer closes the banner, and focus that was in it goes back where it came from.
  function answer(then: () => void, event: MouseEvent) {
    const here = banner.current
    then()
    // A press of a key shows where focus went; a click leaves the page where it is.
    if (here?.contains(document.activeElement)) focusBack(before.current, here, event.detail === 0)
  }

  return (
    <section
      aria-label={props.label}
      className="banner"
      data-open={open}
      inert={!open}
      onFocus={onFocus}
      ref={banner}
    >
      {props.children}
      <h2 className="name">{props.title}</h2>
      <p>{props.text}</p>
      <div className="banner__answers">
        <Button onClick={(event) => answer(props.onAccept, event)} pale>
          {words.accept}
        </Button>
        <Button onClick={(event) => answer(props.onDecline, event)} pale>
          {words.decline}
        </Button>
        <button className="link" onClick={props.onSettings} type="button">
          {words.settings}
        </button>
      </div>
    </section>
  )
}
