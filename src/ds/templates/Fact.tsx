import type { FactBlock } from '@/payload-types'

import { Figure } from '../molecules/Figure'
import { Picture } from '../molecules/Picture'

// A picture and the one number that matters, set over the foot of the page's title.
export function Fact({ section }: { section: FactBlock }) {
  return (
    <section className="block fact" id={section.anchor ?? undefined}>
      <Picture picture={section.picture} sizes="(width <= 860px) 100vw, 60vw" />
      <div className="fact__field">
        <Figure>{section.figure}</Figure>
        <p className="lead">{section.text}</p>
      </div>
    </section>
  )
}
