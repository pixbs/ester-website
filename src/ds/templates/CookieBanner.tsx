import type { ReactNode } from 'react'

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
  const { words } = props
  return (
    <section aria-label={props.label} className="banner" data-open={props.open} inert={!props.open}>
      {props.children}
      <h2 className="name">{props.title}</h2>
      <p>{props.text}</p>
      <div className="banner__answers">
        <Button onClick={props.onAccept} pale>
          {words.accept}
        </Button>
        <Button onClick={props.onDecline} pale>
          {words.decline}
        </Button>
        <button className="link" onClick={props.onSettings} type="button">
          {words.settings}
        </button>
      </div>
    </section>
  )
}
