import type { CSSProperties, ReactNode } from 'react'

import { formFields } from '@/blocks/form/view'
import { type Language, toHref } from '@/i18n/address'
import type { FormBlock, Site } from '@/payload-types'

import { Picture, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Form as Fields, type FormWords } from '../organisms/Form'

// A form beside a picture: its heading, what to write, the fields, and the other ways to reach the same person.
export function Form(props: {
  language: Language
  links: NonNullable<Site['links']>
  privacy: ReactNode
  section: FormBlock
  words: FormWords
}) {
  const { language, links, section, words } = props
  const { anchor, form, heading, picture, text } = section
  // A form that was deleted leaves its bare id.
  if (typeof form !== 'object' || !form) return null
  return (
    <section
      className="block contact"
      data-plain={!uploaded(picture) || undefined}
      id={anchor ?? undefined}
    >
      <Picture
        frames={[
          { below: 860, width: 0, height: 0 },
          // As tall as the form beside it, which is about 80vw with the fields of a contact form.
          { width: 38, height: 80 },
        ]}
        picture={picture}
      />
      <div className="contact__body">
        {(heading || text) && (
          <div className="stack">
            {heading && <Words>{heading}</Words>}
            {text && (
              <p className="lead" data-in="rise" style={{ '--i': 2 } as CSSProperties}>
                {text}
              </p>
            )}
          </div>
        )}
        <Fields
          fields={formFields(form)}
          form={form.id}
          language={language}
          privacy={props.privacy}
          submit={form.submitButtonLabel || null}
          words={words}
        >
          {links.length > 0 && (
            <ul className="contact__links">
              {links.map(({ id, label, url }) => (
                <li key={id}>
                  <a className="link" href={toHref(language, url)}>
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </Fields>
      </div>
    </section>
  )
}
