'use client'

import { type CSSProperties, useEffect, useId, useState } from 'react'

import type { AreasBlock } from '@/payload-types'

import { type Frame, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Area } from '../organisms/Area'

// The open strip is as wide as this many closed ones, as --area-open says.
const OPEN = 1.9

// Heights are --h-area at each width.
const framesFor = (count: number): Frame[] => [
  { below: 600, width: 100, height: 61.8 },
  { below: 860, width: 50, height: 38.2 },
  { width: Math.ceil((100 * OPEN) / (count - 1 + OPEN)), height: 30.9 },
]

// Areas of work as strips in one row, where one stands open and the pointer, a press or the keyboard opens another.
// On a tablet and a phone every strip stands open.
export function Areas(props: { section: AreasBlock; first?: boolean }) {
  const { section } = props
  const [open, setOpen] = useState(0)
  const [narrow, setNarrow] = useState(false)
  const id = useId()
  useEffect(() => {
    const query = matchMedia('(width <= 860px)')
    const follow = () => setNarrow(query.matches)
    follow()
    query.addEventListener('change', follow)
    return () => query.removeEventListener('change', follow)
  }, [])
  const count = section.items.length
  const frames = framesFor(count)
  const lead = props.first && section.items.find((one) => uploaded(one.picture))
  return (
    <section className="block" id={section.anchor ?? undefined}>
      {section.heading && (
        <div className="areas__head">
          <Words>{section.heading}</Words>
        </div>
      )}
      <div className="areas__row" style={{ '--areas': count } as CSSProperties}>
        {section.items.map((one, at) => (
          <Area
            first={one === lead}
            frames={frames}
            key={one.id ?? at}
            onOpen={() => setOpen(at)}
            open={narrow || at === open}
            order={at}
            picture={one.picture}
            place={one.place}
            result={one.result}
            text={one.text}
            textId={`${id}-${at}`}
            title={one.title}
          />
        ))}
      </div>
    </section>
  )
}
