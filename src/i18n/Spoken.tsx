'use client'

import { createContext, type ReactNode, useContext } from 'react'

import type { Dictionary } from './en'

type Pages = Pick<Dictionary, 'error' | 'lost'>

const Spoken = createContext<Pages | null>(null)

// The pages of a wrong address and of a failure are drawn in the browser, so the frame hands them the admin's words.
export const Speak = ({ children, words }: { children: ReactNode; words: Pages }) => (
  <Spoken value={words}>{children}</Spoken>
)

// The frame always hands them down, so the browser carries no other language's words.
export const useSpoken = () => useContext(Spoken)!
