import { expect, test } from './fixtures.ts'

const sizes = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 700 },
]

for (const size of sizes) {
  test(`V10: narrativa scroll-linked, marca e navegação ${size.width}`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.setViewportSize(size)
    await page.goto('/?cr-stage=v10', { waitUntil: 'domcontentloaded' })

    const story = page.locator('.cr10-story')
    await expect(story).toBeVisible()
    await expect(page.locator('.cr10-sculpture-front')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'O tempo encontra o som.' })).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    const stageHeight = await page.locator('.cr10-stage').evaluate((el) => el.getBoundingClientRect().height)
    expect(stageHeight).toBeGreaterThanOrEqual(size.height - 2)

    const moveTo = async (progress: number) => {
      await page.evaluate((p) => {
        const scene = document.querySelector('.cr10-story') as HTMLElement
        const travel = scene.offsetHeight - innerHeight
        scrollTo({ top: Math.round(scene.offsetTop + travel * p), behavior: 'instant' })
      }, progress)
      await expect.poll(async () => {
        return story.evaluate((el) => Number(el.style.getPropertyValue('--cr10-p')))
      }, { timeout: 10_000 }).toBeGreaterThan(progress - .05)
    }

    await moveTo(.34)
    const scale = await story.evaluate((el) => Number(el.style.getPropertyValue('--cr10-logo-scale')))
    expect(scale).toBeGreaterThan(1.15)
    await expect(story).toHaveAttribute('data-chapter', '2')
    const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(nav).toBeVisible()
    await expect(nav.getByRole('button', { name: 'CRONOSSOM — ir para o início' }).locator('img')).toHaveCount(1)

    await moveTo(.63)
    await expect(story).toHaveAttribute('data-chapter', '3')
    await moveTo(.94)
    await expect(story).toHaveAttribute('data-chapter', '4')

    // A intro permanece acessível ao voltar à Home; não há autoskip da sessão.
    await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }))
    await expect.poll(() => story.evaluate(el => Number(el.style.getPropertyValue('--cr10-p')))).toBeLessThan(.03)

    await page.getByRole('button', { name: 'Ir ao espaço de trabalho' }).click()
    await expect(page.locator('.cr10-workspace-bridge')).toBeInViewport()
    await nav.getByRole('button', { name: 'Abrir menu' }).click()
    const panel = page.getByRole('dialog', { name: 'Menu de navegação do CRONOSSOM' })
    await expect(panel).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(panel).toHaveCount(0)
    await nav.getByRole('combobox', { name: 'Tema da interface' }).selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await nav.getByRole('button', { name: 'Abrir menu' }).click()
    await panel.getByRole('button', { name: /Modelos/ }).click()
    await expect(page.getByRole('heading', { name: 'Meus modelos', exact: true })).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    expect(errors).toEqual([])

    const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(noOverflow).toBeLessThanOrEqual(1)
  })
}

test('V10: movimento reduzido mantém a logo, CTA e acesso ao workspace', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?cr-stage=v10')
  await expect(page.locator('.cr10-stage')).toBeVisible()
  await expect(page.getByRole('heading', { name: 'O tempo encontra o som.' })).toBeVisible()
  await page.getByRole('button', { name: 'Ir ao espaço de trabalho' }).click()
  await expect(page.locator('.cr10-workspace-bridge')).toBeInViewport()
})

test('V10: versões V9 e legacy continuam acessíveis', async ({ page }) => {
  await page.goto('/?cr-stage=v9')
  await expect(page.locator('.cr9-stage')).toBeVisible()
  await expect(page.locator('.cr10-stage')).toHaveCount(0)
  await page.goto('/?cr-stage=legacy')
  await expect(page.locator('.sidebar')).toBeVisible()
  await expect(page.locator('.cr10-stage')).toHaveCount(0)
})
