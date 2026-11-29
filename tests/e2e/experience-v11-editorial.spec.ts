import { expect, test } from './fixtures.ts'

const widths = [1440, 768, 390, 320]

for (const width of widths) {
  test(`DA/UI-04 + 06B.2: Home monocromatica, sem ornamentos Royal e sem overflow ${width}px`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize({ width, height: width === 1440 ? 900 : width === 768 ? 1024 : width === 390 ? 844 : 700 })
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const story = page.locator('.cr11-story')
    const stage = story.locator('.cr10-stage')
    await expect(story).toBeVisible()
    await expect(stage.locator('.cr11-editorial-details')).toHaveCount(1)
    await expect(stage.locator('.cr10-atmosphere')).toHaveCount(0)
    await expect(stage.locator('.cr10-sculpture-front')).toHaveAttribute('src', '/cronossom-logo.svg')

    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)

    // A navbar da V11 deve conservar os seis destinos reais após o scroll.
    await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }))
    const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(nav).toBeVisible()
    await expect(nav.locator('.cr11-links button')).toHaveCount(6) // seis destinos preservados
    const theme = nav.getByRole('combobox', { name: 'Tema da interface' })
    await theme.selectOption('dark')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    const tokens = await stage.evaluate((el) => {
      const s = getComputedStyle(el)
      const root = getComputedStyle(document.querySelector('.cr11-layout') as HTMLElement)
      return { background: s.backgroundColor, motif: s.backgroundImage, pageBg: root.getPropertyValue('--cr9-bg').trim() }
    })
    expect(tokens.pageBg).toBe('#080809')
    expect(tokens.background).toBe('rgb(8, 8, 9)')
    // 06B.2: o antigo SVG de fundo foi removido para preservar a marca.
    expect(tokens.motif).toBe('none')
    await theme.selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    const light = await stage.evaluate(el => ({ bg: getComputedStyle(el).backgroundColor, motif: getComputedStyle(el).backgroundImage }))
    expect(light.bg).toBe('rgb(246, 246, 244)')
    expect(light.motif).toBe('none')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  })
}
