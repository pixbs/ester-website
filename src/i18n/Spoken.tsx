'use client'

import { createContext, type ReactNode, useContext } from 'react'

import type { Language } from './address'
import type { Dictionary } from './en'
import { code } from './words'

type Pages = Pick<Dictionary, 'error' | 'lost'>

const Spoken = createContext<Pages | null>(null)

// The pages of a wrong address and of a failure are drawn in the browser, so the frame hands them the admin's words.
export const Speak = ({ children, words }: { children: ReactNode; words: Pages }) => (
  <Spoken value={words}>{children}</Spoken>
)

export const useSpoken = (language: Language) => useContext(Spoken) ?? code[language]
