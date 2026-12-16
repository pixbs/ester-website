'use client'

import { useEffect, useState } from 'react'

import { CookieBanner } from '@/ds/templates/CookieBanner'
import { CookieSettings } from '@/ds/templates/CookieSettings'
import { Mascot } from '@/ds/organisms/Mascot'
import type { Upload } from '@/ds/molecules/Picture'
import type { Language } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'

import { Analytics, isSetUp } from './Analytics'
import { decide, useChoice } from './choice'
import { registry } from './registry'
import { onSettings, openSettings } from './Settings'

const all = registry.map(({ id }) => id)

// Asks once, and opens again from the foot of the page so that the answer can be changed. Until statistics are set up
// it shows nothing.
export function Consent(props: {
  crumb: Upload
  figure: Upload
  language: Language
  words: Dictionary['consent']
}) {
  const { crumb, figure, language, words } = props
  const choice = useChoice()
  const [open, setOpen] = useState(false)
  // Each opening starts from the saved answer, not from switches left unsaved.
  const [opened, setOpened] = useState(0)
  useEffect(
    () =>
      onSettings(() => {
        setOpened((times) => times + 1)
        setOpen(true)
      }),
    [],
  )
  if (!isSetUp || choice === undefined) return null

  const answer = (on: string[]) => {
    decide(on)
    setOpen(false)
  }
  const mascot = <Mascot crumb={crumb} figure={figure} />
  const [first] = registry
  return (
    <>
      <Analytics />
      <CookieBanner
        label={words.settings}
        onAccept={() => answer(all)}
        onDecline={() => answer([])}
        onSettings={openSettings}
        open={!choice && !open}
        text={first.purpose[language]}
        title={first.title[language]}
        words={words}
      >
        {mascot}
      </CookieBanner>
      <CookieSettings
        entries={registry.map(({ id, details, purpose, title }) => ({
          id,
          details: details[language],
          purpose: purpose[language],
          title: title[language],
        }))}
        key={opened}
        on={choice?.on ?? []}
        onClose={() => setOpen(false)}
        onSave={answer}
        open={open}
        words={words}
      >
        {mascot}
      </CookieSettings>
    </>
  )
}
