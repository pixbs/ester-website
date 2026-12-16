'use client'

import type { ComponentProps } from 'react'

import { Button } from '@/ds/molecules/Button'

import { isSetUp } from './Analytics'

const OPEN = 'cookie-settings'

// Calls back each time someone asks for the settings, wherever on the page.
export function onSettings(open: () => void) {
  addEventListener(OPEN, open)
  return () => removeEventListener(OPEN, open)
}

export const openSettings = () => dispatchEvent(new Event(OPEN))

// Opens the settings from anywhere on the page, and is not there while nothing needs a yes.
export function SettingsButton({ children, ...props }: ComponentProps<typeof Button>) {
  return (
    isSetUp && (
      <Button {...props} onClick={openSettings}>
        {children}
      </Button>
    )
  )
}
