import { type Entry, registry, versionOf } from '@/consent/registry'

import { type Language, languages } from './address'
import de from './de'
import en, { type Dictionary } from './en'
import zh from './zh'

export const code: Record<Language, Dictionary> = { en, de, zh }

// The global Words read in all languages: every word is an object of its languages.
type Written = { [name: string]: unknown }

const said = (value: unknown, language: Language) => {
  const word = (value as Partial<Record<Language, unknown>> | null | undefined)?.[language]
  return typeof word === 'string' && word.trim() ? word : undefined
}

const within = (written: unknown, name: string) => (written as Written | null | undefined)?.[name]

// The words of the code, each one replaced by what the admin holds for it in this language.
function over<T extends object>(words: T, written: unknown, language: Language): T {
  return Object.fromEntries(
    Object.entries(words).map(([name, word]) => [
      name,
      typeof word === 'string'
        ? (said(within(written, name), language) ?? word)
        : over(word as object, within(written, name), language),
    ]),
  ) as T
}

// The words a visitor reads in a language, and the version of the cookie question, made from every language of it.
export function wordsOf(written: unknown, language: Language) {
  const entries: Entry[] = registry.map(({ id, ...words }) => {
    const ours = within(within(written, 'cookies'), id)
    const each = (name: keyof typeof words) =>
      Object.fromEntries(
        languages.map((one) => [one, said(within(ours, name), one) ?? words[name][one]]),
      ) as Record<Language, string>
    return { id, title: each('title'), purpose: each('purpose'), details: each('details') }
  })
  return {
    dictionary: over(code[language], written, language),
    entries: entries.map(({ id, title, purpose, details }) => ({
      id,
      title: title[language],
      purpose: purpose[language],
      details: details[language],
    })),
    version: versionOf(entries),
  }
}
