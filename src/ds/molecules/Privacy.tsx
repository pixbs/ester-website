import type { ReactNode } from 'react'

// Where data is asked for, one quiet line leads to what happens to it; without that page there is no line.
export function Privacy({ children, href }: { children: ReactNode; href: null | string }) {
  return href ? (
    <p className="note">
      <a className="link" href={href}>
        {children}
      </a>
    </p>
  ) : null
}
