import type { ComponentProps } from 'react'

// A quiet button stands beside a main one.
export function Button({ quiet, ...props }: ComponentProps<'button'> & { quiet?: boolean }) {
  return <button className="button" data-quiet={quiet ? '' : undefined} type="button" {...props} />
}
