import type { TextFieldSingleValidation } from 'payload'
import { text } from 'payload/shared'

// A script in a link would run with the rights of whoever presses it.
export const address: TextFieldSingleValidation = (value, options) =>
  value && !/^(https?:|mailto:|tel:|\/)/i.test(value)
    ? 'An address starts with https://, mailto:, tel: or /.'
    : text(value, options)
