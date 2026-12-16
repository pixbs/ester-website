'use client'

import { useState } from 'react'

import { Button } from '@/ds/molecules/Button'
import type { Language } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'

import { Analytics, isSetUp } from './Analytics'
import { decide, useChoice } from './choice'
import { registry } from './registry'

// Asks once, and stays at the foot of the page so that the answer can be changed. Until statistics are set up it
// shows nothing.
export function Consent(props: { language: Language; words: Dictionary['consent'] }) {
  const { language, words } = props
  const choice = useChoice()
  const [open, setOpen] = useState(false)
  if (!isSetUp || choice === undefined) return null

  const answer = (on: string[]) => {
    decide(on)
    setOpen(false)
  }
  return (
    <>
      <Analytics />
      {choice && !open ? (
        <div className="notice__foot">
          <Button onClick={() => setOpen(true)} quiet>
            {words.settings}
          </Button>
        </div>
      ) : (
        <section aria-label={words.settings} className="notice">
          {registry.map(({ id, title, purpose, details }) => (
            <div key={id}>
              <h2 className="heading">{title[language]}</h2>
              <p>{purpose[language]}</p>
              <p>{details[language]}</p>
            </div>
          ))}
          <div className="bar">
            <Button onClick={() => answer([])} quiet>
              {words.decline}
            </Button>
            <Button onClick={() => answer(registry.map(({ id }) => id))} quiet>
              {words.accept}
            </Button>
          </div>
        </section>
      )}
    </>
  )
}
