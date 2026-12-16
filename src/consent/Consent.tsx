'use client'

import { useEffect, useState } from 'react'

import { CookieBanner } from '@/ds/templates/CookieBanner'
import { CookieSettings } from '@/ds/templates/CookieSettings'
import { Mascot } from '@/ds/organisms/Mascot'
import type { Upload } from '@/ds/molecules/Picture'
import type { Dictionary } from '@/i18n/en'

import { Analytics, isSetUp } from './Analytics'
import { decide, useChoice } from './choice'
import { type Entry, registry } from './registry'
import { onSettings, openSettings } from './Settings'

const all = registry.map(({ id }) => id)

// Asks once, and opens again from the foot of the page so that the answer can be changed. Until statistics are set up
// it shows nothing.
export function Consent(props: {
  crumb: Upload
  figure: Upload
  entries: Entry<string>[]
  version: string
  words: Dictionary['consent']
}) {
  const { crumb, entries, figure, version, words } = props
  const choice = useChoice(version)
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
    decide(on, version)
    setOpen(false)
  }
  const mascot = <Mascot crumb={crumb} figure={figure} />
  const [first] = entries
  return (
    <>
      <Analytics asked={version} />
      <CookieBanner
        label={words.settings}
        onAccept={() => answer(all)}
        onDecline={() => answer([])}
        onSettings={openSettings}
        open={!choice && !open}
        text={first.purpose}
        title={first.title}
        words={words}
      >
        {mascot}
      </CookieBanner>
      <CookieSettings
        entries={entries}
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
