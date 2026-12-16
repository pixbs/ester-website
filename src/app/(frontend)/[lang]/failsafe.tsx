'use client'

import { catchError, type ErrorInfo } from 'next/error'

import Failed from './error'

// The frame of the page can fail as well, and the page of an error then takes its place inside it.
export const Failsafe = catchError((_: object, { retry }: ErrorInfo) => <Failed retry={retry} />)
