import { expect, test } from './fixtures.ts'

// 06B.2: valida o giro de duas voltas, a entrada de apoio e a acessibilidade.
test('06B.2: a marca chega inteira e completa 720 graus antes do fim', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const story = page.locator('.cr11-story')
  await expect(story.locator('.cr16d-mark-arrival')).toHaveCount(1)
  await expect(story.locator('.cr16b-mark-reveal img')).toHaveAttribute('src', '/cronossom-logo.svg')
  await expect(story).toHaveAttribute('data-ready', 'true')
  await expect(story).toHaveAttribute('data-motion', 'full')
  async function seek(p: number) {
    const top = await story.evaluate((el, value) => {
      const bounds = el.getBoundingClientRect()
      const travel = bounds.height - window.innerHeight
      if (travel <= 0) throw new Error('Narrativa sem percurso de scroll')
      const destination = Math.round(bounds.top + window.scrollY + travel * value)
      window.scrollTo({ top: destination, behavior: 'instant' })
      return destination
    }, p)
    // Confirma a rolagem real, em ambos os sentidos.
    await expect.poll(() => page.evaluate(value => Math.abs(window.scrollY - value), top), {
      message: `Scroll fisico deve atingir ${top}px (p=${p})`,
    }).toBeLessThanOrEqual(2)
    // O progresso e amortecido; o erro absoluto rejeita valores antigos no retorno.
    await expect.poll(() => story.evaluate((el, value) => {
      const raw = (el as HTMLElement).style.getPropertyValue('--cr10-p')
      return Math.abs(Number.parseFloat(raw) - value)
    }, p), { message: `Progresso visual deve convergir para ${p}` }).toBeLessThanOrEqual(.002)
    await expect(story).toHaveAttribute('data-animating', 'false')
  }
  await seek(.28)
  const a = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  await seek(.72)
  const b = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  expect(b).toBeGreaterThan(a + 160)
  await seek(.99)
  const finalAngle = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  expect(finalAngle).toBeGreaterThan(710)
  expect(finalAngle).toBeLessThanOrEqual(720)
  await seek(.28)
  const reverse = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  expect(reverse).toBeLessThan(b - 160)
})

test('06B.2: camadas chegam de baixo sem esconder a Home em mobile/reduced', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cr11-story')).toHaveAttribute('data-motion','reduced')
  await expect(page.locator('.cr16d-mark-arrival')).toHaveCSS('animation-name','none')
  await expect(page.locator('.cr11-nav')).not.toHaveClass(/cr18-nav-arrival/)
  await expect(page.locator('.cr11-nav')).toHaveCSS('animation-name', 'none')
  const choice = page.locator('.cr11-motion-choice')
  await expect(choice).toBeVisible()
  await expect.poll(() => choice.evaluate(el => el.getBoundingClientRect().top - (document.querySelector('.cr11-nav')?.getBoundingClientRect().bottom ?? Infinity))).toBeGreaterThanOrEqual(4)
  await expect(page.locator('.cr11-story').getByRole('button', { name: /Criar cronograma/ })).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1)
})
