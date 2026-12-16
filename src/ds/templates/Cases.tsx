import type { CSSProperties } from 'react'

import type { Language } from '@/i18n/address'
import type { CasesBlock } from '@/payload-types'

import { type Frame, Picture, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Card } from '../organisms/Card'

type Case = CasesBlock['items'][number]

// Heights are --h-2, --h-4 and --h-5 at each width.
const WIDE: Frame[] = [
  { below: 600, width: 100, height: 88 },
  { below: 860, width: 100, height: 61.8 },
  { width: 100, height: 43 },
]
const LEFT: Frame[] = [
  { below: 600, width: 100, height: 100 },
  { width: 38, height: 34 },
]
// Beside the first card and the picture under it, the right picture grows as tall as both, which is about this tall.
const RIGHT: Frame[] = [
  { below: 600, width: 100, height: 84 },
  { below: 860, width: 62, height: 56 },
  { width: 62, height: 40 },
]

// Pieces of work, four to a round: one wide, two side by side where the first one's card hangs, and one wide again.
// A round of fewer leaves out the pair, or its second half.
export function Cases(props: { language: Language; section: CasesBlock; first?: boolean }) {
  const { language, section } = props
  const lead = props.first && section.items.find((one) => uploaded(one.picture))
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
      <Picture first={one === lead} frames={WIDE} picture={one.picture} />
      {card(one, end)}
    </div>
  )
  const narrow = (one: Case, order: number, frames: Frame[]) => (
    <div className="case cases__narrow">
      <Picture first={one === lead} frames={frames} order={order} picture={one.picture} />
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
            <Picture first={first === lead} frames={WIDE} picture={first.picture} />
            <div className="cases__pair">
              <div>
                {card(first)}
                {narrow(second, 0, LEFT)}
              </div>
              {narrow(third, 1, RIGHT)}
            </div>
          </div>,
          last && wide(last, true),
        ]
      })}
    </section>
  )
}
