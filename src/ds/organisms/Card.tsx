import { type Language, toHref } from '@/i18n/address'

import { Paragraphs } from '../molecules/Paragraphs'

export type Work = {
  title: string
  result?: null | string
  text?: null | string
  url?: null | string
}

// What a piece of work is, with a way to more of it where there is one.
export function Card(props: { work: Work; language: Language }) {
  const { title, result, text, url } = props.work
  return (
    <>
      <h3 className="name">
        {url ? (
          <a className="link" href={toHref(props.language, url)}>
            {title}
          </a>
        ) : (
          title
        )}
      </h3>
      {result && <p className="role">{result}</p>}
      <Paragraphs text={text} />
    </>
  )
}
