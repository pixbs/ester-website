import { getSite } from '@/data/pages'
import { languages } from '@/i18n/address'

import { Astray } from './astray'

// Only a page made at each request ends here: in draft mode or in development.
export default async function NotFound() {
  const site = await getSite(languages[0]).catch(() => null)
  return (
    <Astray clouds={site?.mascot.clouds} crumb={site?.mascot.crumb} figure={site?.mascot.figure} />
  )
}
