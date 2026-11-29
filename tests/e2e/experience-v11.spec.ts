import { expect, test } from './fixtures.ts'

const widths = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 700 },
]

for (const viewport of widths) {
  test(`V11: intro, entrada automática da navbar, 6 destinos e movimento ${viewport.width}`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize(viewport)
    await page.goto('/', { waitUntil: 'domcontentloaded' })

    const story = page.locator('.cr11-story')
    const nav = page.locator('.cr11-nav')
    await expect(story).toBeVisible()
    await expect(nav).toBeVisible()
    await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
    await expect(nav).toHaveCSS('opacity', '1')
    await expect(page.locator('.cr10-sculpture-front')).toBeVisible()
    expect(await story.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(viewport.height * 3)

    await page.evaluate(() => {
      const el = document.querySelector('.cr11-story') as HTMLElement
      scrollTo({ top: Math.round(el.offsetTop + (el.offsetHeight - innerHeight) * .36), behavior: 'instant' })
    })
    await expect.poll(() => story.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--cr10-p')))).toBeGreaterThan(.31)
    await expect(story).toHaveAttribute('data-chapter', '2')
    await expect(nav).toBeVisible()
    await expect(nav).toHaveCSS('opacity', '1')
    await expect(nav).not.toHaveClass(/cr18-nav-arrival/)

    const pages = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(pages.getByRole('button', { name: 'Início', exact: true })).toBeVisible()
    for (const label of ['Criar cronograma', 'Modelos', 'Meus cronogramas', 'Lixeira', 'Configurações e backup']) {
      await expect(pages.getByRole('button', { name: label })).toHaveCount(1)
    }
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toHaveCount(0)

    // O destino é alcançado sem sidebar; no mobile a faixa pode rolar horizontalmente.
    await pages.getByRole('button', { name: 'Configurações e backup' }).click()
    await expect(page.getByRole('heading', { name: 'Configurações e backup', exact: true })).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(nav).toBeVisible()
    await pages.getByRole('combobox', { name: 'Tema da interface' }).selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    expect(errors).toEqual([])
  })
}

test('V11: opt-in explícito permite 4 capítulos com movimento reduzido do sistema', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const story = page.locator('.cr11-story')
  await expect(story).toHaveAttribute('data-motion', 'reduced')
  const originalHeight = await story.evaluate(el => el.getBoundingClientRect().height)
  await page.getByRole('button', { name: 'Ativar animações nesta sessão' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-cr-motion', 'full')
  await expect(story).toHaveAttribute('data-motion', 'full')
  await expect.poll(() => story.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(originalHeight * 3)
  await page.evaluate(() => {
    const el = document.querySelector('.cr11-story') as HTMLElement
    scrollTo({ top: Math.round(el.offsetTop + (el.offsetHeight - innerHeight) * .64), behavior: 'instant' })
  })
  await expect(story).toHaveAttribute('data-chapter', '3')
  await page.getByRole('button', { name: 'Desativar efeitos extras' }).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-cr-motion', 'full')
  await expect(story).toHaveAttribute('data-motion', 'reduced')
})

test('V11: comparação V10 e legacy continua isolada', async ({ page }) => {
  await page.goto('/?cr-stage=v10')
  await expect(page.locator('.cr10-story')).toBeVisible()
  await expect(page.locator('.cr11-nav')).toHaveCount(0)
  await page.goto('/?cr-stage=legacy')
  await expect(page.locator('.sidebar')).toBeVisible()
  await expect(page.locator('.cr11-nav')).toHaveCount(0)
})
