import type { CreditsBlock } from '@/payload-types'

import { CutOut } from '../molecules/Picture'

// Each picture by someone else, with what its licence asks to be said.
export function Credits({
  items,
  href,
}: {
  items: CreditsBlock['items']
  href: (url: string) => string
}) {
  return (
    <div className="credits">
      {items.map(({ id, picture, facts }) => (
        <div className="credits__row" key={id}>
          <CutOut
            picture={picture}
            sizes={[
              // A third of the text, at the ratio the credits draw a picture in.
              { below: 600, width: 100, height: 62 },
              { width: 36, height: 22 },
            ]}
          />
          <dl>
            {facts.map(({ id: fact, label, text, url }) => (
              <div key={fact}>
                <dt>{label}</dt>
                <dd>{url ? <a href={href(url)}>{text}</a> : text}</dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  )
}
