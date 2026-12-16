'use client'

import { useEffect, useRef } from 'react'

// Lets headline and picture of the first screen lean a little towards the pointer, each by its own share.
export function Follow() {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const hero = ref.current?.parentElement
    if (!hero || !matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches)
      return
    const now = { x: 0, y: 0 }
    const aim = { x: 0, y: 0 }
    let frame = 0
    const step = () => {
      now.x += (aim.x - now.x) * 0.08
      now.y += (aim.y - now.y) * 0.08
      hero.style.setProperty('--lean-x', now.x.toFixed(4))
      hero.style.setProperty('--lean-y', now.y.toFixed(4))
      const far = Math.abs(aim.x - now.x) + Math.abs(aim.y - now.y) > 0.002
      frame = far ? requestAnimationFrame(step) : 0
    }
    const onMove = (event: PointerEvent) => {
      aim.x = (event.clientX / innerWidth) * 2 - 1
      aim.y = (event.clientY / innerHeight) * 2 - 1
      frame ||= requestAnimationFrame(step)
    }
    hero.addEventListener('pointermove', onMove)
    return () => {
      hero.removeEventListener('pointermove', onMove)
      cancelAnimationFrame(frame)
    }
  }, [])
  return <span hidden ref={ref} />
}
