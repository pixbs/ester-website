import { type Language, toAddress } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'
import type { Page, Site } from '@/payload-types'

import { type Upload, uploaded } from '../molecules/Picture'
import { Privacy } from '../molecules/Privacy'

import { Answers } from './Answers'
import { Areas } from './Areas'
import { Call } from './Call'
import { Cases } from './Cases'
import { Closing } from './Closing'
import { Description } from './Description'
import { Entries } from './Entries'
import { Fact } from './Fact'
import { Form } from './Form'
import { Hero } from './Hero'
import { Lists } from './Lists'
import { Next } from './Next'
import { Passage } from './Passage'
import { Pictures } from './Pictures'
import { Rail } from './Rail'
import { Roles } from './Roles'
import { SmallPictures } from './SmallPictures'
import { Stage } from './Stage'
import { Story } from './Story'
import { besideOf, Text } from './Text'
import { Title } from './Title'
import { Topics } from './Topics'

type Block = NonNullable<Page['sections']>[number]

// The pictures a block draws, in the order it draws them; a form's picture is hidden on a phone, so it never leads.
const picturesOf = (section: Block): Upload[] => {
  switch (section.blockType) {
    case 'hero':
    case 'fact':
    case 'next':
    case 'passage':
      return [section.picture]
    case 'story':
      return [section.picture, section.second]
    case 'closing':
      return [section.picture, section.turning?.picture]
    case 'cases':
    case 'areas':
    case 'pictures':
    case 'smallPictures':
    case 'rail':
    case 'stage':
      return section.items.map((one) => one.picture)
    case 'text':
      return besideOf(section) === 'picture' ? [section.picture] : []
    default:
      return []
  }
}

// Where the first picture of a page is, which alone loads ahead of the rest.
export const firstPictured = (sections: Block[]) =>
  sections.findIndex((section) => picturesOf(section).some(uploaded))

// Draws a block of the admin with the template of its name.
export function Section(props: {
  language: Language
  links: NonNullable<Site['links']>
  privacy: null | string
  section: Block
  title: string
  words: Dictionary
  first?: boolean
}) {
  const { language, links, privacy, section, title, words, first } = props
  switch (section.blockType) {
    case 'hero':
      return <Hero first={first} language={language} section={section} />
    case 'title':
      return <Title heading={section.heading || title} tone={section.tone} />
    case 'topics':
      return <Topics section={section} />
    case 'areas':
      return <Areas first={first} section={section} />
    case 'cases':
      return <Cases first={first} language={language} section={section} />
    case 'roles':
      return <Roles section={section} />
    case 'lists':
      return <Lists section={section} />
    case 'entries':
      return <Entries section={section} />
    case 'description':
      return <Description section={section} />
    case 'passage':
      return <Passage first={first} section={section} />
    case 'story':
      return <Story first={first} section={section} />
    case 'pictures':
      return <Pictures first={first} language={language} section={section} />
    case 'smallPictures':
      return <SmallPictures first={first} language={language} section={section} />
    case 'fact':
      return <Fact first={first} section={section} />
    case 'rail':
      return <Rail first={first} language={language} section={section} words={words.slides} />
    case 'stage':
      return <Stage first={first} language={language} section={section} words={words.slides} />
    case 'answers':
      return <Answers section={section} />
    case 'text':
      return <Text first={first} language={language} section={section} words={words} />
    case 'form':
      return (
        <Form
          language={language}
          links={links}
          privacy={<Privacy href={privacy && toAddress(language, privacy)} label={words.privacy} />}
          section={section}
          words={words.form}
        />
      )
    case 'next':
      return <Next first={first} language={language} section={section} />
    case 'call':
      return <Call language={language} section={section} />
    case 'closing':
      return <Closing first={first} section={section} />
  }
}
