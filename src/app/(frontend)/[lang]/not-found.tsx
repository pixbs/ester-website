import { getSite } from '@/data/pages'
import { Lost } from '@/ds/templates/Lost'
import { languages } from '@/i18n/address'

// Next.js tells this page no address, so it takes the words of every language along.
const words = {
  en: {
    title: 'This page has flown away',
    text: 'The address may be wrong, or the page has moved.',
    back: 'Back to the website',
  },
  de: {
    title: 'Diese Seite ist davongeflogen',
    text: 'Die Adresse ist vielleicht falsch, oder die Seite ist umgezogen.',
    back: 'Zurück zur Website',
  },
  zh: {
    title: '這個頁面飛走了',
    text: '網址可能有誤，或是頁面已經移動。',
    back: '回到網站',
  },
}

export default async function NotFound() {
  const { mascot, name } = await getSite(languages[0])
  return (
    <Lost
      clouds={mascot.clouds}
      crumb={mascot.crumb}
      figure={mascot.figure}
      name={name}
      words={words}
    />
  )
}
