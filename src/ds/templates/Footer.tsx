import { SettingsButton } from '@/consent/Settings'
import { type Language, toHref } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'

// The last line of every page.
export function Footer(props: {
  language: Language
  links: { id?: null | string; label: string; url: string }[]
  name: string
  words: Pick<Dictionary, 'consent' | 'links' | 'top'>
}) {
  const { language, links, name, words } = props
  return (
    <footer className="footer">
      <p>
        © {new Date().getFullYear()}
        {name && ` ${name}`}
      </p>
      <nav aria-label={words.links}>
        {links.map(({ id, label, url }) => (
          <a className="link" href={toHref(language, url)} key={id}>
            {label}
          </a>
        ))}
        <SettingsButton className="link">{words.consent.settings}</SettingsButton>
        <a className="link" href="#top">
          {words.top}
        </a>
      </nav>
    </footer>
  )
}
