'use client'

import { type CSSProperties, useEffect, useRef } from 'react'

import { Button, ButtonLink } from '../molecules/Button'
import { CutOut, type Upload } from '../molecules/Picture'
import { visit } from './visit'

// An address that has nothing, or a page that failed: a sky with the number, and the mascot hopping along it. A press
// on the sky feeds it.
export function Lost(props: {
  clouds: Upload
  crumb: Upload
  figure: Upload
  home: string
  name?: string
  code?: string
  onRetry?: () => void
  words: { back: string; text: string; title: string; retry?: string }
}) {
  const { clouds, code = '404', crumb, figure, home, name, onRetry, words } = props
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const guest = ref.current?.querySelector<HTMLElement>('.lost__figure:has(img)')
    if (!guest || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return visit(ref.current!, guest)
  }, [])

  return (
    <main className="lost" ref={ref}>
      <CutOut className="lost__cloud" picture={clouds} sizes="120vw" />
      <div aria-hidden className="lost__number display">
        {[...code].map((sign, at) => (
          <span key={at} style={{ '--i': at } as CSSProperties}>
            {sign}
          </span>
        ))}
      </div>
      <CutOut className="lost__cloud lost__cloud--near" picture={clouds} sizes="150vw" />
      <div className="lost__ledge display">
        <CutOut className="lost__crumb" picture={crumb} sizes="6vw" />
        <div className="lost__figure">
          <span>
            <CutOut picture={figure} sizes="30vw" />
          </span>
        </div>
      </div>
      {name && (
        <a className="link lost__name role" href={home}>
          {name}
        </a>
      )}
      <div className="lost__card stack">
        <h1 className="title">{words.title}</h1>
        <p>{words.text}</p>
        {onRetry && words.retry ? (
          <>
            <Button onClick={onRetry}>{words.retry}</Button>
            <a className="link" href={home}>
              {words.back}
            </a>
          </>
        ) : (
          <ButtonLink href={home}>{words.back}</ButtonLink>
        )}
      </div>
    </main>
  )
}
