// Plain text from the admin, where an empty line starts a paragraph.
export function Paragraphs({ text, className }: { text?: null | string; className?: string }) {
  return text
    ?.split(/\n\s*\n/)
    .filter((part) => part.trim())
    .map((part, at) => (
      <p className={className} key={at}>
        {part}
      </p>
    ))
}
