import { expect, test } from './fixtures.ts'

// DA/UI-06B: verifica a sequência nova com o mesmo scroll real da V11.
// Não depende de vídeos, GSAP, WebGL, fundos raster nem medições de FPS.
test('DA/UI-06B.1: marca 3D e camadas de tempo, som e ação sobem pelo palco', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })

  const story = page.locator('.cr11-story')
  await expect(story.locator('.cr16b-environment')).toHaveCount(1)
  await expect(story.locator('.cr16b-timeline')).toHaveCount(1)
  await expect(story.locator('.cr16b-waveform')).toHaveCount(1)
  await expect(story.locator('.cr16b-workflow')).toHaveCount(1)
  await expect(story.locator('.cr10-sculpture-front')).toHaveAttribute('src', '/cronossom-logo.svg')
  await expect(story.locator('#cr10-hero-title')).toBeVisible()
  await expect(story.locator('.cr10-atmosphere,.cr10-orbit,.cr10-aura')).toHaveCount(0)

  async function seek(progress: number) {
    await page.evaluate((p) => {
      const element = document.querySelector<HTMLElement>('.cr11-story')
      if (!element) throw new Error('Home V11 ausente')
      window.scrollTo({ top: Math.round((element.offsetHeight - innerHeight) * p), behavior: 'instant' })
    }, progress)
  }

  await seek(.35)
  await expect(story).toHaveAttribute('data-chapter', '2')
  await expect.poll(() => story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-time-y')))).toBeGreaterThan(-4)
  await expect.poll(() => story.locator('.cr10-sculpture').evaluate(el => Number(getComputedStyle(el).opacity))).toBeGreaterThan(.95)
  await expect.poll(() => story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-down')))).toBeGreaterThan(4)
  await expect.poll(() => story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))).toBeGreaterThan(65)

  await seek(.62)
  await expect(story).toHaveAttribute('data-chapter', '3')
  await expect.poll(() => story.evaluate(el => Math.abs(Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-sound-y'))))).toBeLessThan(7)

  await seek(.90)
  await expect(story).toHaveAttribute('data-chapter', '4')
  await expect.poll(() => story.evaluate(el => Math.abs(Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-action-y'))))).toBeLessThan(5)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('DA/UI-06B: marca, temas e navegação preservados no celular', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cr11-story .cr10-sculpture-front')).toHaveAttribute('src', '/cronossom-logo.svg')
  await page.evaluate(() => window.scrollTo({ top: 650, behavior: 'instant' }))
  const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
  await expect(nav).toBeVisible()
  await expect(nav.locator('.cr11-links button')).toHaveCount(6)
  await nav.getByRole('combobox', { name: 'Tema da interface' }).selectOption('light')
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
  const bg = await page.locator('.cr11-story .cr10-stage').evaluate(el => getComputedStyle(el).backgroundColor)
  expect(bg).toBe('rgb(246, 246, 244)')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})

test('DA/UI-06B: movimento reduzido mantém Home e CTAs acessíveis', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const story = page.locator('.cr11-story')
  await expect(story).toHaveAttribute('data-motion', 'reduced')
  await expect(page.locator('#cr10-hero-title')).toBeVisible()
  await expect(page.locator('.cr11-story').getByRole('button', { name: /Criar cronograma/ })).toBeVisible()
  await expect(story.locator('.cr16b-timeline')).toHaveCSS('opacity', '0')
  const height = await story.evaluate(el => el.getBoundingClientRect().height)
  expect(height).toBeLessThan(844 * 1.4)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
