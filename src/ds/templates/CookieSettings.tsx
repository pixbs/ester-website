'use client'

import { type ReactNode, useEffect, useRef, useState } from 'react'

import { focusBack } from '../atoms/focus'
import { Button } from '../molecules/Button'
import { Switch } from '../molecules/Switch'
import { Option } from '../organisms/Option'

// Every use of cookies with a switch of its own. Nothing changes before it is saved.
export function CookieSettings(props: {
  children?: ReactNode
  entries: { id: string; details: string; purpose: string; title: string }[]
  on: string[]
  onClose: () => void
  onSave: (on: string[]) => void
  open: boolean
  privacy?: ReactNode
  words: Record<'always' | 'close' | 'kept' | 'needed' | 'save' | 'settings', string>
}) {
  const { entries, open, words } = props
  const dialog = useRef<HTMLDialogElement>(null)
  const [on, setOn] = useState(props.on)
  const opener = useRef<{ from: Element; keyboard: boolean }>(null)

  // Once it closes, focus goes back to what opened it, or, where that is gone with the answer, near it.
  useEffect(() => {
    if (open) {
      // Kept once per opening, and never from inside the dialog, so that running twice changes nothing.
      const from = document.activeElement
      if (from && !opener.current && !dialog.current?.contains(from))
        opener.current = { from, keyboard: from.matches(':focus-visible') }
      dialog.current?.showModal()
    } else {
      dialog.current?.close()
      if (opener.current?.keyboard) focusBack(opener.current.from, opener.current.from)
      opener.current = null
    }
  }, [open])

  return (
    <dialog
      aria-labelledby="settings-title"
      className="settings"
      onClick={(event) => event.target === dialog.current && props.onClose()}
      onClose={props.onClose}
      ref={dialog}
    >
      <div className="settings__body">
        <div className="settings__head">
          <h2 className="title" id="settings-title">
            {words.settings}
          </h2>
          <button className="link" onClick={props.onClose} type="button">
            {words.close}
          </button>
        </div>
        <div className="settings__perch">{props.children}</div>
        <div>
          <Option action={<span className="role">{words.always}</span>} title={words.needed}>
            <p>{words.kept}</p>
          </Option>
          {entries.map(({ id, details, purpose, title }) => (
            <Option
              action={
                <Switch
                  labelledBy={`settings-${id}`}
                  on={on.includes(id)}
                  onChange={(yes) => setOn(yes ? [...on, id] : on.filter((one) => one !== id))}
                />
              }
              id={`settings-${id}`}
              key={id}
              title={title}
            >
              <p>{purpose}</p>
              <p className="note">{details}</p>
            </Option>
          ))}
        </div>
        <div className="settings__foot">
          <Button onClick={() => props.onSave(on)}>{words.save}</Button>
          {props.privacy}
        </div>
      </div>
    </dialog>
  )
}
