import type { ComponentProps } from 'react'

// Orange for the one thing a screen asks for, pale on a dark field, and dark on an orange one.
type Look = { pale?: boolean; dark?: boolean | null; children: string }

// The label leaves upwards and comes again from below, which the second copy is for.
const label = (text: string) => <span data-text={text}>{text}</span>

export function Button({
  pale,
  dark,
  children,
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & Look) {
  return (
    <button
      className="button"
      data-dark={dark || undefined}
      data-pale={pale || undefined}
      type="button"
      {...props}
    >
      {label(children)}
    </button>
  )
}

export function ButtonLink({
  pale,
  dark,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'children'> & Look) {
  return (
    <a className="button" data-dark={dark || undefined} data-pale={pale || undefined} {...props}>
      {label(children)}
    </a>
  )
}
