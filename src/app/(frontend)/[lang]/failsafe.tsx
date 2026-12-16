'use client'

import { catchError } from 'next/error'

// What the frame adds to a page may fail alone: the page then stands without it, and nothing of it is tracked.
export const Failsafe = catchError(() => null)
