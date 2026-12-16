'use client'

import { type FormEvent, type ReactNode, useEffect, useRef, useState } from 'react'

import type { FormField } from '@/blocks/form/view'
import { type Language, tags } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'

import { Button } from '../molecules/Button'
import { Field } from '../molecules/Field'

export type FormWords = Dictionary['form']

type Wrong = { missing: string[]; invalid: string[] }
const fine: Wrong = { missing: [], invalid: [] }

// The fields of the form builder in their order. The server checks them, and what was typed stays until it is sent.
// Once it is sent, the answer takes the place of the form.
export function Form(props: {
  form: number
  fields: FormField[]
  submit: string | null
  language: Language
  words: FormWords
  privacy?: ReactNode
  children?: ReactNode
}) {
  const { fields, words } = props
  const [state, setState] = useState<'idle' | 'sending' | 'limited' | 'failed' | 'sent'>('idle')
  const [wrong, setWrong] = useState(fine)
  const opened = useRef(0)
  const form = useRef<HTMLFormElement>(null)
  const answer = useRef<HTMLDivElement>(null)

  useEffect(() => {
    opened.current = performance.now()
  }, [])

  // Focus goes to the answer: the first field at fault, or the words that take the form's place.
  useEffect(() => {
    form.current?.querySelector<HTMLElement>('[aria-invalid]')?.focus()
  }, [wrong])
  useEffect(() => {
    if (state === 'sent') answer.current?.focus()
  }, [state])

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (state === 'sending') return
    const data = new FormData(event.currentTarget)
    setState('sending')
    setWrong(fine)
    try {
      const response = await fetch('/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          form: props.form,
          lang: props.language,
          values: Object.fromEntries(
            fields.map(({ name, kind }) => [
              name,
              kind === 'checkbox' ? data.get(name) === 'on' : String(data.get(name) ?? ''),
            ]),
          ),
          trap: data.get('website'),
          waited: performance.now() - opened.current,
        }),
      })
      if (response.ok) return setState('sent')
      if (response.status === 422) {
        const { missing, invalid } = (await response.json()) as Wrong
        setWrong({ missing, invalid })
        return setState('idle')
      }
      setState(response.status === 429 ? 'limited' : 'failed')
    } catch {
      setState('failed')
    }
  }

  const labels = fields.filter(({ name }) => wrong.missing.includes(name)).map(({ label }) => label)
  const list = new Intl.ListFormat(tags[props.language], { type: 'conjunction' }).format(labels)
  const status =
    state === 'idle'
      ? [
          labels.length > 0 && words.missing.replace('{list}', list),
          wrong.invalid.length > 0 && words.address,
        ]
          .filter(Boolean)
          .join(' ')
      : state === 'sent'
        ? ''
        : words[state]

  const sending = state === 'sending'

  return (
    <>
      {state !== 'sent' && (
        <form className="form" noValidate onSubmit={onSubmit} ref={form}>
          {fields.map((field) => (
            <Field
              choose={words.choose}
              fault={
                wrong.missing.includes(field.name)
                  ? words.required
                  : wrong.invalid.includes(field.name)
                    ? words.incomplete
                    : undefined
              }
              field={field}
              key={field.name}
            />
          ))}
          {/* Only a machine fills what nobody sees. */}
          <input aria-hidden className="form__trap" name="website" tabIndex={-1} type="text" />
          <div className="form__foot">
            <Button aria-disabled={sending} type="submit">
              {props.submit || words.send}
            </Button>
            {props.privacy}
            {props.children}
          </div>
        </form>
      )}
      {/* Once sent, focus reads the answer, so it is not said a second time. */}
      <div className="form__status" role={state === 'sent' ? undefined : 'status'}>
        {state === 'sent' ? (
          <div className="done" ref={answer} tabIndex={-1}>
            <p className="title">{words.sentTitle}</p>
            <p className="lead">{words.sent}</p>
          </div>
        ) : (
          status && <p className="role">{status}</p>
        )}
      </div>
      {state === 'sent' && props.children}
    </>
  )
}
