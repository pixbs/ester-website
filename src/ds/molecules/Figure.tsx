import type { CSSProperties } from 'react'

import { fit } from '../atoms/fit'

// One large number or short word, standing on the edge of its field. The text beside it says the same. Signs that reach
// below the line, as small letters and Chinese do, stand a little higher.
export function Figure({ children }: { children: string }) {
  return (
    <span
      aria-hidden
      className="figure"
      data-deep={/[^\dA-Z +\-.%€$]/.test(children) || undefined}
      style={{ '--fit': fit(children) } as CSSProperties}
    >
      {[...children].map((sign, at) => (
        <span key={at} style={{ '--i': at } as CSSProperties}>
          {sign}
        </span>
      ))}
    </span>
  )
}
