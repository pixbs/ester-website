import type { ComponentProps } from 'react'

// Orange for the one thing a screen asks for, and pale on a dark field.
type Look = { pale?: boolean; children: string }

// The label leaves upwards and comes again from below, which the second copy is for.
const label = (text: string) => <span data-text={text}>{text}</span>

export function Button({
  pale,
  children,
  ...props
}: Omit<ComponentProps<'button'>, 'children'> & Look) {
  return (
    <button className="button" data-pale={pale || undefined} type="button" {...props}>
      {label(children)}
    </button>
  )
}

export function ButtonLink({
  pale,
  children,
  ...props
}: Omit<ComponentProps<'a'>, 'children'> & Look) {
  return (
    <a className="button" data-pale={pale || undefined} {...props}>
      {label(children)}
    </a>
  )
}
