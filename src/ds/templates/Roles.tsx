import type { CSSProperties } from 'react'

import type { RolesBlock } from '@/payload-types'

import { Words } from '../molecules/Words'
import { Role } from '../organisms/Role'

// A career from the top down, where the size of each word is the size of the job.
export function Roles({ section }: { section: RolesBlock }) {
  const { anchor, heading, text, items } = section
  return (
    <section className="block roles" id={anchor ?? undefined}>
      {(heading || text) && (
        <div className="roles__head">
          {heading && <Words>{heading}</Words>}
          {text && (
            <p className="lead" data-in="rise" style={{ '--i': 2 } as CSSProperties}>
              {text}
            </p>
          )}
        </div>
      )}
      <ol className="steps" data-in="roles">
        {items.map(({ id, ...item }, at) => (
          <Role {...item} key={id} order={items.length - 1 - at} />
        ))}
      </ol>
    </section>
  )
}
