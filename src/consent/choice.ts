'use client'

import { useSyncExternalStore } from 'react'

import { registry } from './registry'

// A yes and a no are both kept six months, on the device only, with the version they answered and their date.
const KEY = 'consent'
const KEPT = 183 * 24 * 60 * 60 * 1000

export type Choice = { version: string; at: string; on: string[] }

// An answer the device would not keep holds until the page is left.
let unkept: string | null = null

const stored = () => {
  if (unkept !== null) return unkept
  try {
    return localStorage.getItem(KEY)
  } catch {
    return null
  }
}

// The choice in force, or null where none was made, it is older than six months, or the registry has changed since.
function parse(raw: string | null, version: string): Choice | null {
  try {
    const choice = JSON.parse(raw ?? 'null') as Choice | null
    const young = choice && Date.now() - Date.parse(choice.at) < KEPT
    return young && choice.version === version ? choice : null
  } catch {
    return null
  }
}

// Nothing of an entry loads before this holds a yes to it.
export const chosen = (version: string) => parse(stored(), version)

// The test of parse, run as the page is read, shows the question without waiting for the scripts, and only once its
// font is there, since a question that grew when its font arrived would push its top up the window.
export const ask = (version: string) =>
  `try{var c=JSON.parse(localStorage.getItem(${JSON.stringify(KEY)}))}catch(e){}if(!(c&&c.version===${JSON.stringify(version)}&&Date.now()-Date.parse(c.at)<${KEPT})){var a=function(){document.documentElement.setAttribute('data-ask','')};try{document.fonts.load('1em '+getComputedStyle(document.currentScript.previousElementSibling).fontFamily.split(',')[0]).then(a,a)}catch(e){a()}}`

const listeners = new Set<() => void>()

export function decide(on: string[], version: string) {
  const choice: Choice = {
    version,
    at: new Date().toISOString(),
    on: on.filter((id) => registry.some((entry) => entry.id === id)),
  }
  try {
    localStorage.setItem(KEY, JSON.stringify(choice))
  } catch {
    unkept = JSON.stringify(choice)
  }
  listeners.forEach((listener) => listener())
}

const subscribe = (listener: () => void) => {
  listeners.add(listener)
  addEventListener('storage', listener)
  return () => {
    listeners.delete(listener)
    removeEventListener('storage', listener)
  }
}

// The choice as it changes, here or in another tab; undefined on the server, which cannot know it.
export function useChoice(version: string): Choice | null | undefined {
  const raw = useSyncExternalStore(subscribe, stored, () => undefined)
  return raw === undefined ? undefined : parse(raw, version)
}
