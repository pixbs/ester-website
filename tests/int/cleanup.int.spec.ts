import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'

import type { Form } from '@/payload-types'

let payload: Payload
let form: Form

const TITLE = 'Cleanup, a test form'
const KEYS = ['0'.repeat(64), 'f'.repeat(64)]
const DAY = 24 * 60 * 60 * 1000
const trusted = { depth: 0, overrideAccess: true } as const

const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString()

const submission = (days: number) =>
  payload.create({
    collection: 'form-submissions',
    data: { form: form.id, submissionData: [{ field: 'days', value: String(days) }] },
    ...trusted,
  })

// What the daily cron does: queue the job, then run it.
const run = async () => {
  const job = await payload.jobs.queue({ task: 'cleanup', input: {}, overrideAccess: true })
  await payload.jobs.runByID({ id: job.id, overrideAccess: true, silent: true })
}

async function clean() {
  const { docs } = await payload.find({
    collection: 'forms',
    where: { title: { equals: TITLE } },
    ...trusted,
  })
  const ids = docs.map(({ id }) => id)
  await payload.delete({ collection: 'form-submissions', where: { form: { in: ids } }, ...trusted })
  await payload.delete({ collection: 'forms', where: { id: { in: ids } }, ...trusted })
  await payload.delete({ collection: 'senders', where: { key: { in: KEYS } }, ...trusted })
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await clean()
  await payload.updateGlobal({
    slug: 'site',
    data: { name: 'A name', email: 'site@example.com' },
    draft: false,
    fallbackLocale: false,
    locale: 'en',
    ...trusted,
  })
  form = await payload.create({
    collection: 'forms',
    data: { title: TITLE, fields: [{ blockType: 'text', name: 'days', label: 'Days' }] },
    draft: false,
    fallbackLocale: false,
    locale: 'en',
    ...trusted,
  })
})

afterEach(() => vi.restoreAllMocks())

afterAll(clean)

describe('the daily cleanup', () => {
  it('is queued for the daily cron', () => {
    const task = payload.config.jobs.tasks?.find(({ slug }) => slug === 'cleanup')
    expect(task?.schedule).toEqual([{ cron: '0 3 * * *', queue: 'default' }])
  })

  it('deletes a submission 90 days after it arrived', async () => {
    const old = await submission(91)
    const young = await submission(89)
    // The time it arrived is Payload's own, so the test moves it back in the database.
    for (const [doc, days] of [
      [old, 91],
      [young, 89],
    ] as const) {
      await payload.db.updateOne({
        collection: 'form-submissions',
        id: doc.id,
        data: { createdAt: ago(days) },
      })
    }

    await run()

    const left = await payload.find({
      collection: 'form-submissions',
      where: { form: { equals: form.id } },
      ...trusted,
    })
    expect(left.docs.map(({ id }) => id)).toEqual([young.id])
  })

  it('deletes a sender’s row once the limit no longer counts it', async () => {
    const [past, current] = await Promise.all(
      KEYS.map((key) => payload.create({ collection: 'senders', data: { key }, ...trusted })),
    )
    await payload.db.updateOne({
      collection: 'senders',
      id: past.id,
      data: { createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    })

    await run()

    const left = await payload.find({
      collection: 'senders',
      where: { key: { in: KEYS } },
      ...trusted,
    })
    expect(left.docs.map(({ id }) => id)).toEqual([current.id])
  })

  it('mails Site’s address when a run fails', async () => {
    vi.spyOn(payload, 'delete').mockRejectedValueOnce(new Error('The database is away.'))
    const mailed = vi.spyOn(payload, 'sendEmail').mockResolvedValue(undefined)

    await run()

    expect(mailed).toHaveBeenCalledOnce()
    expect(mailed.mock.calls[0][0]).toMatchObject({
      to: 'site@example.com',
      subject: 'The daily cleanup failed',
    })
  })
})
