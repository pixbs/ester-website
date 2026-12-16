import type { Form } from '@/payload-types'

type Base = { name: string; label: string; required: boolean; half: boolean }

// What the form organism draws for each field of the form builder.
export type FormField =
  | (Base & { kind: 'text' | 'email' | 'textarea' | 'checkbox' })
  | (Base & { kind: 'select'; options: { label: string; value: string }[] })

// Only what the browser needs of a form goes to it.
export const formFields = (form: Form): FormField[] =>
  (form.fields ?? []).map((field) => {
    const base = {
      name: field.name,
      label: field.label || field.name,
      required: Boolean(field.required),
      // Two fields of half a width share a row.
      half: field.width === 50,
    }
    return field.blockType === 'select'
      ? {
          ...base,
          kind: 'select',
          options: (field.options ?? []).map(({ label, value }) => ({ label, value })),
        }
      : { ...base, kind: field.blockType }
  })
