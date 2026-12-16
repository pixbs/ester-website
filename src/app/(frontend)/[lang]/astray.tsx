'use client'

import { usePathname } from 'next/navigation'

import type { Upload } from '@/ds/molecules/Picture'
import { Lost } from '@/ds/templates/Lost'
import { fromAddress, toAddress } from '@/i18n/address'
import de from '@/i18n/de'
import en from '@/i18n/en'
import zh from '@/i18n/zh'

const words = { en: en.lost, de: de.lost, zh: zh.lost }

// Next.js names no address to the page of a 404 it draws in the browser, so the address is read there.
export function Astray(props: { clouds: Upload; crumb: Upload; figure: Upload }) {
  const { language } = fromAddress(usePathname())
  return (
    <>
      <title>{words[language].title}</title>
      <Lost {...props} home={toAddress(language, '/')} words={words[language]} />
    </>
  )
}
