import { expect, test } from './fixtures.ts'

for (const width of [1440, 390]) {
  test(`DA/UI-06A.2.2: barra de adicao e navegacao equilibradas ${width}px`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }))
    const navigation = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(navigation).toBeVisible()
    if (width === 1440) {
      const navWidth = await navigation.evaluate(el => el.getBoundingClientRect().width)
      expect(navWidth).toBeLessThanOrEqual(847)
      expect(navWidth).toBeGreaterThan(700)
    }
    await navigation.getByRole('button', { name: 'Modelos', exact: true }).click()
    await expect(page.getByRole('heading', { name: 'Meus modelos', exact: true }).first()).toBeVisible()
    await page.getByRole('button', { name: /Novo modelo/ }).click()
    const selector = page.getByRole('combobox', { name: 'Tipo do novo bloco' })
    const add = page.getByRole('button', { name: 'Adicionar bloco' })
    await expect(selector).toBeVisible()
    await expect(add).toBeVisible()
    const alignment = await page.locator('.managed-template-add-row').evaluate(el => {
      const select = el.querySelector('select')!.getBoundingClientRect()
      const button = el.querySelector('button')!.getBoundingClientRect()
      return { bottomDelta: Math.abs(select.bottom - button.bottom), row: getComputedStyle(el).display }
    })
    expect(alignment.bottomDelta).toBeLessThanOrEqual(width === 1440 ? 3 : 60)
    expect(alignment.row).toBe('grid')
    await add.click()
    const details = page.locator('.managed-template-block > details')
    await expect(details).toHaveCount(3)
    await details.first().locator('summary').click()
    await expect(details.first()).toHaveAttribute('open', '')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  })
}
