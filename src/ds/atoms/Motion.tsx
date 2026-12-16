'use client'

import { useEffect } from 'react'

// Marks each part as it comes near the window, so that its arrival in motion.css runs once.
export function Motion() {
  useEffect(() => {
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
    for (const part of document.querySelectorAll('[data-in]')) near.observe(part)
    document.documentElement.setAttribute('data-motion', '')
    return () => near.disconnect()
  }, [])
  return null
}
