import type { CSSProperties } from 'react'

import type { AnswersBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Words } from '../molecules/Words'

// Questions on the left and their answers on the right. The ones that matter most are set large.
export function Answers({ section }: { section: AnswersBlock }) {
  return (
    <section className="block answers" data-pad id={section.anchor ?? undefined}>
      {section.items.map(({ id, heading, large, text }) => (
        <div className="answers__row" key={id}>
          {heading && <Words>{heading}</Words>}
          <div className="stack" data-in="rise" style={{ '--i': 1 } as CSSProperties}>
            <Paragraphs className={large ? 'lead' : undefined} text={text} />
          </div>
        </div>
      ))}
    </section>
  )
}
