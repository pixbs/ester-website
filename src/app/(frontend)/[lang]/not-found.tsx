import { type Language, languages, tags, toAddress } from '@/i18n/address'

// Next.js tells this page no address, so it speaks every language.
const words: Record<Language, { title: string; back: string }> = {
  en: { title: 'This page does not exist.', back: 'Go to the first page' },
  de: { title: 'Diese Seite gibt es nicht.', back: 'Zur Startseite' },
  zh: { title: '找不到這個頁面。', back: '回到首頁' },
}

export default function NotFound() {
  return (
    <main className="page">
      <title>404</title>
      {languages.map((language) => (
        <section className="section" key={language} lang={tags[language]}>
          <h1 className="title">{words[language].title}</h1>
          <p>
            <a href={toAddress(language, '/')}>{words[language].back}</a>
          </p>
        </section>
      ))}
    </main>
  )
}
