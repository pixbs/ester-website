// Where data is asked for, one quiet line leads to what happens to it; without that page there is no line.
export function Privacy({ href, label }: { href: null | string; label: string }) {
  return href ? (
    <p className="note">
      <a className="link" href={href}>
        {label}
      </a>
    </p>
  ) : null
}
