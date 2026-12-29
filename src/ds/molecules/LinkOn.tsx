import 'server-only'

import { type Language, leavesSite, toHref } from '@/i18n/address'

// A link that stands alone, with a mark that says whether it stays on this site or opens another in a new tab. The mark
// keeps to the last word, which in Chinese is the last sign.
export function LinkOn(props: { label: string; language: Language; url: string; note?: boolean }) {
  const { label, language, url, note } = props
  const [, words, last] = /^(.*?)([^\s\p{sc=Han}]+|\S)$/su.exec(label.trim()) ?? [null, '', label]
  const outside = leavesSite(url)
  return (
    <a
      className={note ? 'link link-on note' : 'link link-on'}
      href={toHref(language, url)}
      // In a row of slides a script has taken it off the way of the Tab key.
      suppressHydrationWarning
      {...(outside && { rel: 'noopener noreferrer', target: '_blank' })}
    >
      {words}
      <span>
        {last}
        <svg aria-hidden viewBox="0 0 16 16">
          <path d={outside ? 'M3 13L12.5 3.5M4.5 3H13V11.5' : 'M1 8H14M8.5 2.5L14 8L8.5 13.5'} />
        </svg>
      </span>
    </a>
  )
}
