import type { Field } from 'payload'
import { describe, expect, it } from 'vitest'

import { registry, version } from '@/consent/registry'
import { Words } from '@/globals/Words'
import { languages } from '@/i18n/address'
import { code, wordsOf } from '@/i18n/words'

describe('The words of the interface', () => {
  it('are those of the code while the admin holds none, and ask the question as the code does', () => {
    for (const language of languages)
      for (const written of [null, {}, { form: { send: { [language]: '  ' } } }]) {
        const { dictionary, entries, version: asked } = wordsOf(written, language)
        expect(dictionary).toEqual(code[language])
        expect(entries.map(({ title }) => title)).toEqual(
          registry.map(({ title }) => title[language]),
        )
        expect(asked).toBe(version)
      }
  })

  it('take a word written in a language in that language alone', () => {
    const written = { skip: { zh: '跳過' }, form: { send: { de: 'Abschicken', en: null } } }
    expect(wordsOf(written, 'zh').dictionary.skip).toBe('跳過')
    expect(wordsOf(written, 'en').dictionary.skip).toBe(code.en.skip)
    expect(wordsOf(written, 'de').dictionary.form.send).toBe('Abschicken')
    expect(wordsOf(written, 'zh').dictionary.form.send).toBe(code.zh.form.send)
    expect(wordsOf(written, 'de').version).toBe(version)
  })

  it('ask the question again in every language once what it says changes in one', () => {
    const [{ id }] = registry
    const written = { cookies: { [id]: { purpose: { de: 'Eine andere Frage?' } } } }
    expect(wordsOf(written, 'de').entries[0].purpose).toBe('Eine andere Frage?')
    expect(wordsOf(written, 'en').entries[0].purpose).toBe(registry[0].purpose.en)
    for (const language of languages) expect(wordsOf(written, language).version).not.toBe(version)
  })

  it('each say in the admin where they stand and what stands there while empty', () => {
    const leaves = (fields: Field[]): Field[] =>
      fields.flatMap((field) => ('fields' in field ? leaves(field.fields) : [field]))
    const fields = leaves(Words.fields)
    const words = (value: object): string[] =>
      Object.values(value).flatMap((word) => (typeof word === 'string' ? [word] : words(word)))
    expect(fields).toHaveLength(words(code.en).length + registry.length * 3)
    for (const field of fields) {
      const description = String((field.admin as { description?: string }).description)
      expect(description).toMatch(/^[^E].*\. Empty: “.+”$/)
    }
  })
})
