import type { Language } from '@/i18n/address'

type Words = Record<Language, string>

// What needs a yes: its purpose, the company behind it, where its data is stored, and what it keeps on the device.
// A visitor reads it in one language, as Entry<string>.
export type Entry<W = Words> = {
  id: string
  title: W
  purpose: W
  details: W
}

export const registry: Entry[] = [
  {
    id: 'analytics',
    title: { en: 'Visitor statistics', de: 'Besuchsstatistik', zh: '訪客統計' },
    purpose: {
      en: 'May I count visits and clicks? It shows me what people read. Nothing is sold or used for ads.',
      de: 'Darf ich Besuche und Klicks zählen? So sehe ich, was gelesen wird. Nichts wird verkauft oder für Werbung genutzt.',
      zh: '我可以統計造訪與點擊嗎？這能讓我知道大家讀了什麼。資料不會出售，也不會用於廣告。',
    },
    details: {
      en: 'PostHog, Inc. (USA) does this for me. The data is stored in Frankfurt. A cookie (ph_*) stays for 1 year.',
      de: 'Das übernimmt PostHog, Inc. (USA). Die Daten liegen in Frankfurt. Ein Cookie (ph_*) bleibt 1 Jahr.',
      zh: '這項服務由 PostHog, Inc.（美國）提供，資料存放於法蘭克福。Cookie（ph_*）保留 1 年。',
    },
  },
]

// The version of the consent is what it says: any change to an entry, in the code or in the admin, is a new version,
// which asks again.
export const versionOf = (entries: Entry[]) => {
  let hash = 5381
  for (const char of JSON.stringify(entries)) hash = (hash * 33) ^ char.charCodeAt(0)
  return (hash >>> 0).toString(36)
}

// The version while the admin holds no words of its own.
export const version = versionOf(registry)
