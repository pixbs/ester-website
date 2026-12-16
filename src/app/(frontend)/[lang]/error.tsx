'use client'

import { Lost } from '@/ds/templates/Lost'
import de from '@/i18n/de'
import en from '@/i18n/en'
import zh from '@/i18n/zh'

const words = { en: en.error, de: de.error, zh: zh.error }

// Whatever failed, this page needs nothing that may have failed with it: its words come along, and it has no pictures.
export default function Failed({ retry }: { retry: () => void }) {
  return <Lost clouds={null} code="500" crumb={null} figure={null} onRetry={retry} words={words} />
}
