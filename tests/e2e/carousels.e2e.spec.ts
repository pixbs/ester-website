import type { Page } from '@playwright/test'

import { content } from '../fixtures/content'

import { expect, test } from './test'

const names = { rail: content.en.headings.rail, stage: content.en.job }

const parts = (page: Page, anchor: 'rail' | 'stage') => {
  const section = page.locator(`#${anchor}`)
  return {
    row: section.locator('.slides'),
    count: section.locator('.pager p'),
    back: section.getByRole('button', { name: 'Previous picture' }),
    on: section.getByRole('button', { name: 'Next picture' }),
    link: (at: number) => section.getByRole('link', { name: `${names[anchor]} ${at}` }),
    slide: (at: number) => section.locator('.slides > li').nth(at),
  }
}

for (const anchor of ['rail', 'stage'] as const) {
  test(`moves the ${anchor} by one with the arrows and the keyboard, and stops at its ends`, async ({
    page,
  }) => {
    await page.goto('/every-block')
    const { row, count, back, on, slide } = parts(page, anchor)
    await expect(count).toHaveText('1 / 3')
    await expect(back).toHaveAttribute('aria-disabled', 'true')

    await on.click()
    await expect(count).toHaveText('2 / 3')
    await expect(slide(1)).toBeInViewport({ ratio: 0.3 })
    await expect(back).not.toHaveAttribute('aria-disabled')

    await row.focus()
    await page.keyboard.press('ArrowRight')
    await expect(count).toHaveText('3 / 3')
    await page.keyboard.press('ArrowLeft')
    await expect(count).toHaveText('2 / 3')

    // The arrow that has just led to the end is off, and still holds the focus.
    await on.focus()
    await page.keyboard.press('Enter')
    await expect(count).toHaveText('3 / 3')
    await expect(on).toHaveAttribute('aria-disabled', 'true')
    await expect(on).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(count).toHaveText('3 / 3')

    // Two quick presses are two slides.
    await back.dblclick()
    await expect(count).toHaveText('1 / 3')
  })

  test(`counts the slides of the ${anchor} when it is scrolled by hand`, async ({ page }) => {
    await page.goto('/every-block')
    const { row, count, on } = parts(page, anchor)
    await expect(count).toHaveText('1 / 3')
    await row.hover()
    await page.mouse.wheel(10_000, 0)
    await expect(count).toHaveText('3 / 3')
    await expect(on).toHaveAttribute('aria-disabled', 'true')
  })

  test(`gives the focus only to the link of the ${anchor} that shows`, async ({ page }) => {
    await page.goto('/every-block')
    const { row, count, back, on, link } = parts(page, anchor)
    await expect(count).toHaveText('1 / 3')
    await row.focus()
    await page.keyboard.press('Tab')
    await expect(link(0)).toBeFocused()
    await page.keyboard.press('Tab')
    await expect(back).toBeFocused()

    await on.click()
    await expect(count).toHaveText('2 / 3')
    await row.focus()
    await page.keyboard.press('Tab')
    await expect(link(1)).toBeFocused()
    await expect(link(1)).toBeInViewport({ ratio: 1 })

    await page.keyboard.press('ArrowRight')
    await expect(count).toHaveText('3 / 3')
    await expect(row).toBeFocused()
  })

  test(`shows neither arrows nor a count for one slide alone in the ${anchor}`, async ({
    page,
  }) => {
    await page.goto('/english-alone')
    const { slide } = parts(page, anchor)
    await expect(slide(0)).toBeVisible()
    await expect(page.locator(`#${anchor} .pager`)).toHaveCount(0)
  })
}

test.describe('without a script', () => {
  test.use({ javaScriptEnabled: false })

  test('lets every slide be scrolled to and read, without arrows that do nothing', async ({
    page,
  }) => {
    await page.goto('/every-block')
    for (const anchor of ['rail', 'stage'] as const) {
      const { count, on, link, slide } = parts(page, anchor)
      await expect(count).toBeHidden()
      await expect(on).toBeHidden()
      for (const at of [0, 1, 2]) {
        await link(at).scrollIntoViewIfNeeded()
        await expect(link(at)).toBeInViewport({ ratio: 1 })
        await expect(slide(at)).toContainText(content.en.words)
      }
    }
  })
})
