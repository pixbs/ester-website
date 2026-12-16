import type { FactBlock } from '@/payload-types'

import { Figure } from '../molecules/Figure'
import { Picture } from '../molecules/Picture'

// A picture and the one number that matters, set over the foot of the page's title.
export function Fact({ section, first }: { section: FactBlock; first?: boolean }) {
  return (
    <section className="block fact" id={section.anchor ?? undefined}>
      <Picture
        first={first}
        frames={[
          { below: 600, width: 100, height: 88 },
          { below: 860, width: 100, height: 61.8 },
          { width: 62, height: 43 },
        ]}
        picture={section.picture}
      />
      <div className="fact__field">
        <Figure>{section.figure}</Figure>
        <p className="lead">{section.text}</p>
      </div>
    </section>
  )
}
