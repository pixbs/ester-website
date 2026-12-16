import { describe, expect, it } from 'vitest'

import { uploadStep } from '@/mcp'

describe('the step after getUploadInstructions', () => {
  it('online, names the request to the file store that the admin would send', () => {
    const step = uploadStep({
      type: 'dispatch',
      name: 'uploadToVercelBlob',
      data: { pathname: 'media/a folder/photo.jpg', token: 'a-client-token' },
      file: { mimeType: 'image/jpeg' },
    })
    expect(step).toContain(
      'PUT to https://vercel.com/api/blob/?pathname=media%2Fa%20folder%2Fphoto.jpg',
    )
    expect(step).toContain('"authorization: Bearer <data.token>"')
    expect(step).toContain('"x-content-type: image/jpeg"')
    expect(step).toContain('"source":"uploadReference"')
  })

  it('in a sandbox, sends the bytes to the site itself', () => {
    const step = uploadStep({
      type: 'http',
      file: { mimeType: 'image/jpeg' },
      request: { url: '/api/upload-instructions/an-id' },
    })
    expect(step).toContain('/api/upload-instructions/an-id. It answers 204.')
  })

  it('leaves alone an answer it does not know', () => {
    expect(uploadStep({ type: 'dispatch', name: 'another', file: { mimeType: 'image/png' } })).toBe(
      undefined,
    )
  })
})
