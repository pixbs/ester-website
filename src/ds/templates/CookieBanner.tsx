'use client'

import { type FocusEvent, type MouseEvent, type ReactNode, useEffect, useRef } from 'react'

import { focusBack } from '../atoms/focus'
import { Button } from '../molecules/Button'

// Asks for a yes at the foot of the window, where yes and no weigh the same.
export function CookieBanner(props: {
  children?: ReactNode
  // Drawn before the page runs: it shows where the page is marked as asking.
  early?: boolean
  label: string
  onAccept: () => void
  onDecline: () => void
  onSettings: () => void
  open: boolean
  privacy?: ReactNode
  text: string
  title: string
  words: { accept: string; decline: string; settings: string }
}) {
  const { open, words } = props
  const banner = useRef<HTMLElement>(null)
  const before = useRef<HTMLElement>(null)

  // The banner lies over the foot of the window, so the page needs to know how much of it is covered.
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

  // The answer makes the banner inert, which would leave focus nowhere; a click leaves the page as it is.
  function answer(then: () => void, event: MouseEvent) {
    const here = banner.current
    then()
    if (event.detail === 0 && here?.contains(document.activeElement))
      focusBack(before.current, here)
  }

  return (
    <section
      aria-label={props.label}
      className="banner"
      data-early={props.early || undefined}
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
        {props.privacy}
      </div>
    </section>
  )
}
