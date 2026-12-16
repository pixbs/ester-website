import type { Access, PayloadRequest } from 'payload'

declare module 'payload' {
  export interface RequestContext {
    // Set by the site's own server code alone: no REST, MCP or admin request can reach the context.
    site?: true
  }
}

export const signedIn = ({ req }: { req: PayloadRequest }) => Boolean(req.user)

export const isAdmin = ({ req }: { req: PayloadRequest }) => req.user?.role === 'admin'

export const isSite = ({ req }: { req: PayloadRequest }) => req.context.site === true

export const signedInOrSite = ({ req }: { req: PayloadRequest }) =>
  Boolean(req.user) || req.context.site === true

// The site reads what is published, in the language it reads in; the public API reads nothing.
export const signedInOrPublished: Access = ({ req }) => {
  if (req.user) return true
  return req.context.site === true ? { _status: { equals: 'published' } } : false
}
