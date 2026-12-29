import type { CSSProperties } from 'react'

import type { ClosingBlock } from '@/payload-types'

import { fit } from '../atoms/fit'
import { CutOut, uploaded } from '../molecules/Picture'

// As wide as --closing-picture.
const WIDE = '(width <= 600px) 150vw, 140vw'

// The end of a page: a name as wide as the window, standing behind a picture that is cut out. One part of the picture
// may turn, such as the blades of a turbine: a second picture of the same size that holds that part alone.
export function Closing({ section, first }: { section: ClosingBlock; first?: boolean }) {
  const { heading, picture, turning } = section
  return (
    <section
      className="block closing"
      data-in="name"
      style={
        {
          '--fit': fit(heading),
          '--x': `${turning?.x ?? 50}%`,
          '--y': `${turning?.y ?? 50}%`,
          '--axis': `${turning?.axis ?? 0}deg`,
          '--squash': (turning?.squash ?? 100) / 100,
        } as CSSProperties
      }
    >
      <h2 className="display">
        {heading?.split(' ').map((word, at) => (
          <span key={at} style={{ '--i': at } as CSSProperties}>
            {at > 0 && ' '}
            {word}
          </span>
        ))}
      </h2>
      <CutOut className="closing__picture" first={first} picture={picture} sizes={WIDE} />
      {turning?.picture && (
        <div className="closing__picture closing__turning" data-always>
          <CutOut first={first && !uploaded(picture)} picture={turning.picture} sizes={WIDE} />
        </div>
      )}
    </section>
  )
}
