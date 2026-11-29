import { expect, test } from './fixtures.ts'

for (const width of [1440, 390, 320]) {
  test(`DA/UI-06A.2: vidro funcional e backup alinhado em ${width}px`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 390 ? 844 : 700 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const nav = page.locator('.cr11-nav')
    await expect(nav).toBeVisible()
    await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await expect(nav).toHaveCSS('opacity', '1')
    const navigation = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(navigation.locator('.cr11-links button')).toHaveCount(6)
    await navigation.getByRole('button', { name: 'Configurações e backup' }).click()
    await expect(page.getByRole('heading', { name: 'Configurações e backup', exact: true })).toBeVisible()
    await expect(page.locator('.page-heading .eyebrow')).toHaveText('PRIVACIDADE E SEGURANÇA')
    const proportions = await page.locator('.main-content').evaluate(el => {
      const main = el.getBoundingClientRect()
      const sub = el.querySelector('.page-heading p')?.getBoundingClientRect()
      return { mainWidth: main.width, subtitleWidth: sub?.width ?? 0 }
    })
    expect(proportions.mainWidth).toBeLessThanOrEqual(width >= 1280 ? 1181 : width + 1)
    expect(proportions.subtitleWidth).toBeLessThanOrEqual(705)

    const importPanel = page.locator('.cr16-import-workspace')
    await expect(importPanel).toBeVisible()
    const importWidth = await importPanel.evaluate(el => el.getBoundingClientRect().width)
    expect(importWidth).toBeLessThanOrEqual(width >= 1280 ? 861 : width + 1)
    const protectedImport = importPanel.locator('fieldset.cr16-import-protected')
    await expect(protectedImport).toBeVisible()
    const geometry = await protectedImport.evaluate((field) => {
      const file = field.querySelector('.backup-file-picker-row')!.getBoundingClientRect()
      const pass = field.querySelector('input[type="password"]')!.getBoundingClientRect()
      return {
        left: Math.abs(file.left - pass.left),
        width: Math.abs(file.width - pass.width),
        background: getComputedStyle(field).backgroundColor,
      }
    })
    expect(geometry.left).toBeLessThanOrEqual(2)
    expect(geometry.width).toBeLessThanOrEqual(2)
    expect(geometry.background).toBe('rgba(0, 0, 0, 0)')

    const theme = navigation.getByRole('combobox', { name: 'Tema da interface' })
    await theme.selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
    await expect(navigation.locator('.cr11-link[aria-current="page"]')).toHaveCount(1)
  })
}
