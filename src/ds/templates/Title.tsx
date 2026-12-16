import { Words } from '../molecules/Words'

// The head of every page but the first: its title on a field of colour.
export function Title({ heading, tone }: { heading: string; tone?: null | string }) {
  return (
    <section className="heading" data-tone={tone ?? '2'}>
      <Words as="h1" className="heading__title">
        {heading}
      </Words>
    </section>
  )
}
