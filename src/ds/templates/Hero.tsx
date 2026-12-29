import Image from 'next/image'
import { type CSSProperties, Fragment } from 'react'

import { type Language, toHref } from '@/i18n/address'
import type { HeroBlock } from '@/payload-types'

import { fit } from '../atoms/fit'
import { ButtonLink } from '../molecules/Button'
import { CutOut, uploaded } from '../molecules/Picture'
import { Follow } from './Follow'

// At most as wide as --hero-max.
const WIDE =
  '(width <= 600px) and (aspect-ratio <= 1/1) 295vw, (width <= 860px) and (aspect-ratio <= 1/1) 227vw, 148vw'

// The first screen: a sky, the headline, and a person cut out of their photo in front of it. What matters in the
// picture, such as a face, always stands between the headline and the foot of the window.
export function Hero(props: { language: Language; section: HeroBlock; first?: boolean }) {
  const { language, section, first } = props
  const { heading, text, note, button, picture, subject } = section
  const image = uploaded(picture)
  const sky = uploaded(section.sky)
  const lines = (heading ?? '').split('\n')
  const ratio = image ? image.height / image.width : 1
  let word = 0
  return (
    <section
      className="hero"
      style={
        {
          '--fit': fit(heading),
          '--lines': lines.length,
          '--subject-top': ((subject?.top ?? 20) / 100) * ratio,
          '--subject-height': ((subject?.height ?? 20) / 100) * ratio,
          '--subject-x': (subject?.x ?? 50) / 100,
        } as CSSProperties
      }
    >
      <Follow />
      <h1 className="display hero__title">
        <span>
          {lines.map((line, at) => (
            <Fragment key={at}>
              {at > 0 && ' '}
              <span className="hero__line">
                {line.split(' ').map((one, place) => (
                  <Fragment key={place}>
                    {place > 0 && ' '}
                    <span style={{ '--i': word++ } as CSSProperties}>{one}</span>
                  </Fragment>
                ))}
              </span>
            </Fragment>
          ))}
        </span>
      </h1>
      <CutOut className="hero__picture" first={first} picture={picture} sizes={WIDE} />
      {/* After the picture, which alone is loaded ahead; a sky is soft, so the window's width is enough where a tall
          window cuts it narrower. */}
      {sky && <Image {...sky} alt="" className="hero__sky" sizes="100vw" />}
      <div className="hero__card stack">
        {text && <p>{text}</p>}
        {note && <p className="hero__note">{note}</p>}
        {button?.label && button.url && (
          <ButtonLink href={toHref(language, button.url)}>{button.label}</ButtonLink>
        )}
      </div>
    </section>
  )
}
