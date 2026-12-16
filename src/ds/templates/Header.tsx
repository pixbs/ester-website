'use client'

import { useEffect, useState } from 'react'

import { HOME, type Language, languages, names, tags, toAddress, toHref } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'

// The name, the ways into the site, and the languages. On a small window the last two open from a button.
export function Header(props: {
  language: Language
  menu: { id?: null | string; label: string; url: string }[]
  name: string
  slug: string
  words: Pick<Dictionary, 'languages' | 'main' | 'menu'>
}) {
  const { language, menu, name, slug, words } = props
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const onKey = ({ key }: KeyboardEvent) => key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  return (
    <header className="header">
      <a className="link header__name" href={toAddress(language, '/')}>
        {name}
      </a>
      <button
        aria-controls="menu"
        aria-expanded={open}
        className="link header__open"
        onClick={() => setOpen(!open)}
        type="button"
      >
        {words.menu}
      </button>
      <div className="header__menu" id="menu" onClick={() => setOpen(false)}>
        {menu.length > 0 && (
          <nav aria-label={words.main}>
            {menu.map(({ id, label, url }) => (
              <a className="link" href={toHref(language, url)} key={id}>
                {label}
              </a>
            ))}
          </nav>
        )}
        <nav aria-label={words.languages}>
          {languages.map((one) => (
            <a
              aria-current={one === language ? 'true' : undefined}
              className="link"
              href={toAddress(one, slug === HOME ? '/' : `/${slug}`)}
              hrefLang={tags[one]}
              key={one}
              lang={tags[one]}
            >
              {names[one]}
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
