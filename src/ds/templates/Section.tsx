import type { Language } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'
import type { Page, Site } from '@/payload-types'

import { Answers } from './Answers'
import { Call } from './Call'
import { Cases } from './Cases'
import { Closing } from './Closing'
import { Entries } from './Entries'
import { Fact } from './Fact'
import { Form } from './Form'
import { Hero } from './Hero'
import { Lists } from './Lists'
import { Next } from './Next'
import { Roles } from './Roles'
import { Story } from './Story'
import { Text } from './Text'
import { Title } from './Title'
import { Topics } from './Topics'

// Draws a block of the admin with the template of its name.
export function Section(props: {
  language: Language
  links: NonNullable<Site['links']>
  section: NonNullable<Page['sections']>[number]
  title: string
  words: Dictionary
}) {
  const { language, links, section, title, words } = props
  switch (section.blockType) {
    case 'hero':
      return <Hero language={language} section={section} />
    case 'title':
      return <Title heading={section.heading || title} tone={section.tone} />
    case 'topics':
      return <Topics section={section} />
    case 'cases':
      return <Cases language={language} section={section} />
    case 'roles':
      return <Roles section={section} />
    case 'lists':
      return <Lists section={section} />
    case 'entries':
      return <Entries section={section} />
    case 'story':
      return <Story section={section} />
    case 'fact':
      return <Fact section={section} />
    case 'answers':
      return <Answers section={section} />
    case 'text':
      return <Text language={language} section={section} words={words} />
    case 'form':
      return <Form language={language} links={links} section={section} words={words.form} />
    case 'next':
      return <Next language={language} section={section} />
    case 'call':
      return <Call language={language} section={section} />
    case 'closing':
      return <Closing section={section} />
  }
}
