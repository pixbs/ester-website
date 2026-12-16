import Image from 'next/image'
import type { CSSProperties } from 'react'

import type { Media } from '@/payload-types'

export type Upload = null | number | Pick<Media, 'alt' | 'height' | 'url' | 'width'> | undefined

// A picture as the admin holds it; nothing where it was deleted.
export const uploaded = (upload: Upload) =>
  upload && typeof upload === 'object' && upload.url && upload.width && upload.height
    ? { alt: upload.alt ?? '', height: upload.height, src: upload.url, width: upload.width }
    : null

// A picture in a frame it fills, cut around its focal point, drifting a little as the page scrolls.
export function Picture(props: { picture: Upload; sizes: string; order?: number }) {
  const { picture, sizes, order = 0 } = props
  const image = uploaded(picture)
  if (!image) return null
  const { focalX, focalY } = picture as Media
  return (
    <figure className="picture" data-in="picture" style={{ '--i': order } as CSSProperties}>
      <span>
        <Image
          {...image}
          alt={image.alt}
          sizes={sizes}
          style={{ objectPosition: `${focalX ?? 50}% ${focalY ?? 50}%` }}
        />
      </span>
    </figure>
  )
}

// A picture cut out of its ground, which stands free in a block.
export function CutOut(props: {
  picture: Upload
  sizes: string
  className?: string
  eager?: boolean
}) {
  const image = uploaded(props.picture)
  return (
    image && (
      <Image
        {...image}
        alt={image.alt}
        className={props.className}
        preload={props.eager}
        sizes={props.sizes}
      />
    )
  )
}
