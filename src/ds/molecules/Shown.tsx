import Image from 'next/image'
import type { CSSProperties } from 'react'

import { type Frame, Picture, sizesIn, type Upload, uploaded } from './Picture'

export type Showing = { picture?: Upload; whole?: boolean | null; phonePicture?: Upload }

// A photo that fills its frame, or a screenshot whole on a field of colour, as a table or a map must stay readable.
// The frames start with the phone's, where a detail may stand in the screenshot's place.
export function Shown(props: {
  of: Showing
  frames: Frame[]
  first?: boolean
  order?: number
  still?: boolean
}) {
  const { of, frames, first, order = 0, still } = props
  if (!of.whole)
    return (
      <Picture first={first} frames={frames} order={order} picture={of.picture} still={still} />
    )
  const screen = uploaded(of.picture)
  if (!screen) return null
  const detail = uploaded(of.phonePicture)
  const image = (one: typeof screen, within: Frame[], on?: 'phone' | 'wide') => (
    <Image
      {...one}
      alt={one.alt}
      data-on={on}
      fetchPriority={first ? 'high' : undefined}
      preload={first}
      sizes={sizesIn(within, one.width / one.height, true)}
    />
  )
  return (
    <figure
      className="screenshot"
      data-in={still ? undefined : 'whole'}
      style={{ '--i': order } as CSSProperties}
    >
      <span>
        {detail ? (
          <>
            {image(screen, [{ below: 600, width: 0, height: 0 }, ...frames], 'wide')}
            {image(
              detail,
              [
                { ...frames[0], below: 600 },
                { width: 0, height: 0 },
              ],
              'phone',
            )}
          </>
        ) : (
          image(screen, frames)
        )}
      </span>
    </figure>
  )
}
