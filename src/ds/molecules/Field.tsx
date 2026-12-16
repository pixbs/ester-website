import { useId } from 'react'

import type { FormField } from '@/blocks/form/view'

// One field of a form. Its label lies in it, and moves up once something is written. A fault is named beside it.
export function Field(props: { field: FormField; fault?: string; choose: string }) {
  const { field, fault } = props
  const id = useId()
  const shared = {
    'aria-describedby': fault ? `${id}-fault` : undefined,
    'aria-invalid': Boolean(fault) || undefined,
    id,
    name: field.name,
    required: field.required,
  }
  const said = fault && (
    // A checkbox is named by all its label holds, so the fault there is heard as its description alone.
    <span aria-hidden={field.kind === 'checkbox' || undefined} className="fault" id={`${id}-fault`}>
      {fault}
    </span>
  )
  if (field.kind === 'checkbox')
    return (
      <label className="check" data-half={field.half || undefined} htmlFor={id}>
        <input {...shared} type="checkbox" />
        {field.label}
        {said}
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
      {said}
    </div>
  )
}
