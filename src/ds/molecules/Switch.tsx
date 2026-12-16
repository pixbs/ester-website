// On or off, at once.
export function Switch(props: {
  labelledBy: string
  on: boolean
  onChange: (on: boolean) => void
}) {
  return (
    <button
      aria-checked={props.on}
      aria-labelledby={props.labelledBy}
      className="switch"
      onClick={() => props.onChange(!props.on)}
      role="switch"
      type="button"
    >
      <span />
    </button>
  )
}
