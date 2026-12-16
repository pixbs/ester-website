'use client'

import { usePathname } from 'next/navigation'

import type { Upload } from '@/ds/molecules/Picture'
import { Lost } from '@/ds/templates/Lost'
import { fromAddress, toAddress } from '@/i18n/address'
import { useSpoken } from '@/i18n/Spoken'

// Next.js names no address to the page of a 404 it draws in the browser, so the address is read there.
export function Astray(props: { clouds: Upload; crumb: Upload; figure: Upload }) {
  const { language } = fromAddress(usePathname())
  const words = useSpoken(language).lost
  return (
    <>
      <title>{words.title}</title>
      <Lost {...props} home={toAddress(language, '/')} words={words} />
    </>
  )
}
