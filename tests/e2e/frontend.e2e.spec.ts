import { test, expect } from '@playwright/test'

test.describe('Frontend', () => {
  test('can load homepage', async ({ page }) => {
    await page.goto('/')
    await expect(page).toHaveTitle(/CHỨNG NHÂN/)
    await expect(page.locator('main')).toBeVisible()
  })
})
