import type { ReactNode } from 'react'

// Something to switch on or off, or to know that it is always on.
export function Option(props: {
  action: ReactNode
  children: ReactNode
  id?: string
  title: string
}) {
  return (
    <div className="option">
      <div className="option__head">
        <h3 className="name" id={props.id}>
          {props.title}
        </h3>
        {props.action}
      </div>
      {props.children}
    </div>
  )
}
