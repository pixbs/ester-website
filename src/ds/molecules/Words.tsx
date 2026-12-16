import { type CSSProperties, Fragment } from 'react'

// A title whose words rise out of their own line, one after the other.
export function Words(props: {
  as?: 'h1' | 'h2' | 'h3'
  children: string
  className?: string
  id?: string
}) {
  const { as: Tag = 'h2', children, className = 'head', id } = props
  return (
    <Tag className={className} data-in="words" id={id}>
      {children.split(' ').map((word, at) => (
        <Fragment key={at}>
          {at > 0 && ' '}
          <span className="word" style={{ '--i': at } as CSSProperties}>
            <span>{word}</span>
          </span>
        </Fragment>
      ))}
    </Tag>
  )
}
