import type { CSSProperties } from 'react'

import type { Language } from '@/i18n/address'
import type { CasesBlock } from '@/payload-types'

import { Picture } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Card } from '../organisms/Card'

type Case = CasesBlock['items'][number]

const WIDE = '100vw'
const HALF = '(width <= 600px) 100vw, 62vw'

// Pieces of work, four to a round: one wide, two side by side where the first one's card hangs, and one wide again.
// A round of fewer leaves out the pair, or its second half.
export function Cases({ language, section }: { language: Language; section: CasesBlock }) {
  const rounds = Array.from({ length: Math.ceil(section.items.length / 4) }, (_, at) =>
    section.items.slice(at * 4, at * 4 + 4),
  )
  const card = (one: Case, end?: boolean) => (
    <div className="card stack" data-end={end || undefined} data-gap="2" data-in="card">
      <Card language={language} work={one} />
    </div>
  )
  const wide = (one: Case, end?: boolean) => (
    <div className="case cases__wide" key={one.id}>
      <Picture picture={one.picture} sizes={WIDE} />
      {card(one, end)}
    </div>
  )
  const narrow = (one: Case, order: number) => (
    <div className="case cases__narrow">
      <Picture order={order} picture={one.picture} sizes={HALF} />
      <div
        className="cases__text stack"
        data-gap="2"
        data-in="rise"
        style={{ '--i': order + 2 } as CSSProperties}
      >
        <Card language={language} work={one} />
      </div>
    </div>
  )
  return (
    <section className="block cases" data-pad id={section.anchor ?? undefined}>
      {section.heading && <Words>{section.heading}</Words>}
      {rounds.map((round) => {
        const [first, second, third, last] = round
        if (!third) return round.map((one, at) => wide(one, at === 1))
        return [
          <div className="cases__wide" key={first.id}>
            <Picture picture={first.picture} sizes={WIDE} />
            <div className="cases__pair">
              <div>
                {card(first)}
                {narrow(second, 0)}
              </div>
              {narrow(third, 1)}
            </div>
          </div>,
          last && wide(last, true),
        ]
      })}
    </section>
  )
}
