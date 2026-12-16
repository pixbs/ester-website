import { formFields } from '@/blocks/form/view'
import type { Language } from '@/i18n/address'
import type { FormBlock } from '@/payload-types'

import { Form as Fields, type FormWords } from '../organisms/Form'

export function Form(props: { language: Language; section: FormBlock; words: FormWords }) {
  const { form, heading } = props.section
  // A form that was deleted leaves its bare id.
  if (typeof form !== 'object' || !form) return null
  return (
    <section className="section">
      {heading && <h2 className="heading">{heading}</h2>}
      <Fields
        fields={formFields(form)}
        form={form.id}
        language={props.language}
        submit={form.submitButtonLabel || null}
        words={props.words}
      />
    </section>
  )
}
