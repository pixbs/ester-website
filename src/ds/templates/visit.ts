// The places on the number where the mascot can stand, in sizes of its letters from the middle.
const SPOTS = [-0.2825, 0.059, 0.5635]
const ARRIVE = 'cubic-bezier(.4,.05,.6,.95)'

// The mascot lands on the number, hops after the pointer, and eats the crumb that a press on the sky drops.
export function visit(sky: HTMLElement, figure: HTMLElement) {
  const turn = figure.firstElementChild as HTMLElement
  const body = turn.firstElementChild as HTMLElement
  const crumb = sky.querySelector<HTMLElement>('.lost__crumb')
  const signs = [...sky.querySelectorAll('.lost__number > span')]
  let at = 1
  let place = 1.15
  let busy = true
  let feeding = false
  let gone = false
  let last = 0

  const wait = (time: number) => new Promise((done) => setTimeout(done, time))
  const run = (element: HTMLElement, frames: Keyframe[], options: KeyframeAnimationOptions) =>
    element.animate(frames, options).finished.catch(() => {})

  const jump = async (to: number, up: number, duration: number, fall = 0) => {
    const from = place
    turn.style.scale = to > from ? '-1 1' : '1 1'
    const frames = Array.from({ length: 17 }, (_, step) => {
      const part = step / 16
      const height = -up * 4 * part * (1 - part) - fall * (1 - part)
      return { translate: `${from + (to - from) * part}em ${height}em` }
    })
    body.animate(
      [
        { rotate: '0deg', scale: '1 .9' },
        { offset: 0.35, rotate: '16deg', scale: '1 1.06' },
        { offset: 0.8, rotate: '-9deg', scale: '1 1' },
        { offset: 0.93, rotate: '0deg', scale: '1 .93' },
        { rotate: '0deg', scale: '1 1' },
      ],
      { duration: duration + 120, easing: 'ease-out' },
    )
    await run(figure, frames, { duration, easing: ARRIVE })
    place = to
    figure.style.translate = `${to}em 0`
  }

  const hop = async (to: number) => {
    busy = true
    const far = to !== at
    at = to
    await jump(SPOTS[to], far ? 0.17 : 0.05, far ? 620 : 260)
    busy = false
  }

  const peck = (iterations: number) =>
    run(
      body,
      [
        { rotate: '0deg' },
        { easing: 'ease-in', offset: 0.35, rotate: '-33deg' },
        { offset: 0.5, rotate: '-25deg' },
        { offset: 0.62, rotate: '-33deg' },
        { rotate: '0deg' },
      ],
      { duration: 460, easing: 'ease-out', iterations },
    )

  const nearest = ({ clientX }: PointerEvent) => {
    const gaps = signs.map((sign) => {
      const { left, width } = sign.getBoundingClientRect()
      return Math.abs(clientX - left - width / 2)
    })
    return gaps.indexOf(Math.min(...gaps))
  }

  const feed = async (spot: number) => {
    if (feeding || gone || !crumb) return
    feeding = true
    crumb.style.translate = `${SPOTS[spot] - 0.1}em 0`
    crumb.style.opacity = '1'
    void run(
      crumb,
      [
        { transform: 'translateY(-70vh) rotate(-200deg)' },
        { easing: 'ease-out', offset: 0.62, transform: 'none' },
        { easing: 'ease-in', offset: 0.8, transform: 'translateY(-70%) rotate(24deg)' },
        { transform: 'none' },
      ],
      { duration: 760, easing: 'ease-in' },
    )
    while (busy && !gone) await wait(60)
    await wait(420)
    if (gone) return
    await hop(spot)
    turn.style.scale = '1 1'
    busy = true
    for (const scale of [0.72, 0.42, 0]) {
      await wait(90)
      await peck(1)
      if (gone) return
      void run(crumb, [{ scale }], { duration: 120, fill: 'forwards' })
    }
    crumb.style.opacity = '0'
    crumb.getAnimations().forEach((animation) => animation.cancel())
    busy = false
    feeding = false
  }

  const free = (event: PointerEvent) => !(event.target as Element).closest('a, .lost__card')
  const onPress = (event: PointerEvent) => free(event) && void feed(nearest(event))
  const onMove = (event: PointerEvent) => {
    if (busy || feeding || !free(event) || Date.now() - last < 900) return
    const spot = nearest(event)
    if (spot === at) return
    last = Date.now()
    void hop(spot)
  }
  sky.addEventListener('pointerdown', onPress)
  sky.addEventListener('pointermove', onMove)

  const stay = async () => {
    figure.style.translate = `${place}em -.5em`
    await wait(1100)
    await jump(SPOTS[1], 0.1, 1150, 0.5)
    busy = false
    await wait(500)
    void feed(0)
    while (!gone) {
      await wait(2600 + Math.random() * 1400)
      if (gone || busy || feeding || document.hidden) continue
      const chance = Math.random()
      if (chance < 0.45) {
        busy = true
        await peck(2)
        busy = false
      } else await hop(chance < 0.6 ? at : (at + 1 + Math.floor(Math.random() * 2)) % 3)
    }
  }
  void stay()

  return () => {
    gone = true
    sky.removeEventListener('pointerdown', onPress)
    sky.removeEventListener('pointermove', onMove)
  }
}
