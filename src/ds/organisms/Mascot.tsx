import { CutOut, type Upload } from '../molecules/Picture'

// A small guest that stands on an edge and picks at its crumb. It is there for the eye alone.
export function Mascot({ figure, crumb }: { figure: Upload; crumb: Upload }) {
  if (!figure || typeof figure !== 'object') return null
  return (
    <div aria-hidden className="mascot">
      <CutOut className="mascot__crumb" picture={crumb} sizes="10vw" />
      <span>
        <CutOut picture={figure} sizes="20rem" />
      </span>
    </div>
  )
}
