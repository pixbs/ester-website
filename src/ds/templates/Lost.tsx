'use client'

import { usePathname } from 'next/navigation'
import { type CSSProperties, useEffect, useRef } from 'react'

import { fromAddress, type Language, toAddress } from '@/i18n/address'

import { ButtonLink } from '../molecules/Button'
import { CutOut, type Upload } from '../molecules/Picture'
import { visit } from './visit'

// An address that has nothing: a sky with the number, and the mascot hopping along it. A press on the sky feeds it.
export function Lost(props: {
  clouds: Upload
  crumb: Upload
  figure: Upload
  name: string
  words: Record<Language, { back: string; text: string; title: string }>
}) {
  const { clouds, crumb, figure, name } = props
  const { language } = fromAddress(usePathname())
  const words = props.words[language]
  const home = toAddress(language, '/')
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const guest = ref.current?.querySelector<HTMLElement>('.lost__figure:has(img)')
    if (!guest || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    return visit(ref.current!, guest)
  }, [])

  return (
    <main className="lost" ref={ref}>
      <title>404</title>
      <CutOut className="lost__cloud" picture={clouds} sizes="120vw" />
      <div aria-hidden className="lost__number display">
        {[...'404'].map((sign, at) => (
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
      <a className="link lost__name role" href={home}>
        {name}
      </a>
      <div className="lost__card stack">
        <h1 className="title">{words.title}</h1>
        <p>{words.text}</p>
        <ButtonLink href={home}>{words.back}</ButtonLink>
      </div>
    </main>
  )
}
