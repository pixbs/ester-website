import { useId } from 'react'

import type { FormField } from '@/blocks/form/view'

// One field of a form. Its label lies in it, and moves up once something is written.
export function Field(props: { field: FormField; invalid: boolean; choose: string }) {
  const { field, invalid } = props
  const id = useId()
  const shared = {
    'aria-invalid': invalid || undefined,
    id,
    name: field.name,
    required: field.required,
  }
  if (field.kind === 'checkbox')
    return (
      <label className="check" data-half={field.half || undefined} htmlFor={id}>
        <input {...shared} type="checkbox" />
        {field.label}
      </label>
    )
  return (
    <div className="field" data-half={field.half || undefined}>
      {field.kind === 'textarea' ? (
        <textarea {...shared} placeholder=" " />
      ) : field.kind === 'select' ? (
        <select {...shared} defaultValue="">
          <option value="">{props.choose}</option>
          {field.options.map(({ label, value }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      ) : (
        <input
          {...shared}
          autoComplete={field.kind === 'email' ? 'email' : undefined}
          placeholder=" "
          type={field.kind}
        />
      )}
      <label htmlFor={id}>{field.label}</label>
    </div>
  )
}
