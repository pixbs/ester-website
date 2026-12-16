import Image from 'next/image'
import type { CSSProperties } from 'react'

import type { Media } from '@/payload-types'

export type Upload = null | number | Pick<Media, 'alt' | 'height' | 'url' | 'width'> | undefined

// A frame from the window's width up to `below`, its width and height in hundredths of the window's width.
export type Frame = { below?: 600 | 860; width: number; height: number }

// A framed picture is drawn at 112 percent of its frame's height, as --picture-over says.
const OVER = 1.12

// A picture as the admin holds it; nothing where it was deleted.
export const uploaded = (upload: Upload) =>
  upload && typeof upload === 'object' && upload.url && upload.width && upload.height
    ? { alt: upload.alt ?? '', height: upload.height, src: upload.url, width: upload.width }
    : null

// The width a picture is drawn at in each frame: a frame taller than the picture shows a narrow part of a wide one.
// Frames are listed from the narrowest window; a frame of no width is one that is hidden.
export const sizesIn = (frames: Frame[], ratio: number) =>
  frames
    .map(({ below, width, height }) => {
      const drawn = `${Math.ceil(Math.max(width, height * ratio))}vw`
      return below ? `(width <= ${below}px) ${width ? drawn : '0px'}` : drawn
    })
    .join(', ')

// A picture in a frame it fills, cut around its focal point, drifting a little as the page scrolls. The first picture
// of a page loads ahead of the rest.
export function Picture(props: {
  picture: Upload
  frames: Frame[]
  first?: boolean
  order?: number
}) {
  const { picture, frames, first, order = 0 } = props
  const image = uploaded(picture)
  if (!image) return null
  const { focalX, focalY } = picture as Media
  return (
    <figure className="picture" data-in="picture" style={{ '--i': order } as CSSProperties}>
      <span>
        <Image
          {...image}
          alt={image.alt}
          fetchPriority={first ? 'high' : undefined}
          preload={first}
          sizes={sizesIn(frames, (OVER * image.width) / image.height)}
          style={{ objectPosition: `${focalX ?? 50}% ${focalY ?? 50}%` }}
        />
      </span>
    </figure>
  )
}

// A picture cut out of its ground, which stands free in a block.
export function CutOut(props: {
  picture: Upload
  sizes: string | Frame[]
  className?: string
  first?: boolean
}) {
  const image = uploaded(props.picture)
  return (
    image && (
      <Image
        {...image}
        alt={image.alt}
        className={props.className}
        fetchPriority={props.first ? 'high' : undefined}
        preload={props.first}
        sizes={
          typeof props.sizes === 'string'
            ? props.sizes
            : sizesIn(props.sizes, image.width / image.height)
        }
      />
    )
  )
}
