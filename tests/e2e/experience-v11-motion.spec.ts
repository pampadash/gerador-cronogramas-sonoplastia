import { expect, test } from './fixtures.ts'

test('DA/UI-05: rotas funcionam com tema e movimento reduzido', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // A navegacao editorial permanece funcional mesmo sem animacao.
  const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
  await page.evaluate(() => scrollTo({ top: 650, behavior: 'instant' }))
  await expect(nav).toBeVisible()
  await nav.getByRole('button', { name: 'Modelos' }).click()
  await expect(page.getByRole('heading', { name: 'Meus modelos', exact: true })).toBeVisible()
  await nav.getByRole('button', { name: 'Meus cronogramas' }).click()
  await expect(page.getByRole('heading', { name: 'Meus cronogramas', exact: true })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
  await nav.getByRole('button', { name: 'Início', exact: true }).click()
  await expect(page.locator('#cr10-hero-title')).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.dataset.cr11RouteMotion)).toBeUndefined()
})

test('DA/UI-05: paginas mudam com transicao nativa quando disponivel', async ({ page }) => {
  test.setTimeout(90_000)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => scrollTo({ top: 650, behavior: 'instant' }))
  const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
  await nav.getByRole('button', { name: 'Configurações e backup' }).click()
  await expect(page.getByRole('heading', { name: 'Configurações e backup', exact: true })).toBeVisible()
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.cr11RouteMotion ?? '')).toBe('')
  const anim = await page.locator('.page-heading').evaluate(el => getComputedStyle(el).animationName)
  expect(anim === 'none' || anim.includes('cr11-heading-in')).toBeTruthy()
})
