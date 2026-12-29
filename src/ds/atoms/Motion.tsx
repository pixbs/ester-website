'use client'

import { useEffect } from 'react'

import { page } from './slides'

// Sets the rows of slides going, and marks each part as it comes near the window, so that its arrival in motion.css runs
// once.
export function Motion() {
  useEffect(() => {
    document.querySelectorAll('.pager').forEach(page)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const near = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue
          target.setAttribute('data-seen', '')
          near.unobserve(target)
        }
      },
      { rootMargin: '0px 0px 15% 0px' },
    )
    for (const part of document.querySelectorAll('[data-in]')) {
      // What the window already shows arrives without being hidden, so that the browser counts it at its first paint.
      const { top, bottom } = part.getBoundingClientRect()
      if (top < innerHeight && bottom > 0) part.setAttribute('data-first', '')
      near.observe(part)
    }
    document.documentElement.setAttribute('data-motion', '')
    return () => near.disconnect()
  }, [])
  return null
}
