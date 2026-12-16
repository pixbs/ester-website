import { useId } from 'react'

import type { FormField } from '@/blocks/form/view'

// One field of a form under its label.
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
      <label className="check" htmlFor={id}>
        <input {...shared} type="checkbox" />
        {field.label}
      </label>
    )
  return (
    <div className="field">
      <label htmlFor={id}>{field.label}</label>
      {field.kind === 'textarea' ? (
        <textarea {...shared} className="input" rows={6} />
      ) : field.kind === 'select' ? (
        <select {...shared} className="input" defaultValue="">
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
          className="input"
          type={field.kind}
        />
      )}
    </div>
  )
}
