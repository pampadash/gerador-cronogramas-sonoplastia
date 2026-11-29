import { expect, test } from './fixtures.ts'

const viewportSizes = [
  { width: 1440, height: 900 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 700 },
]

for (const size of viewportSizes) {
  test(`V9: scroll, marca, navegação global e tema ${size.width}`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))
    await page.setViewportSize(size)
    await page.goto('/?cr-stage=v9', { waitUntil: 'domcontentloaded' })

    await expect(page.locator('.cr9-stage')).toBeVisible()
    await expect(page.locator('.cr9-sculpture-front')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'O tempo encontra o som.' })).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(page.locator('.cr9-nav nav')).toHaveCount(0)
    const geometry = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      stageHeight: document.querySelector('.cr9-stage')!.getBoundingClientRect().height,
      viewport: innerHeight,
    }))
    expect(geometry.overflow).toBeLessThanOrEqual(1)
    expect(geometry.stageHeight).toBeGreaterThanOrEqual(geometry.viewport - 1)

    await page.evaluate(() => window.scrollTo({ top: Math.round(innerHeight * 0.88), behavior: 'instant' }))
    await expect.poll(() => page.locator('.cr9-story').evaluate((el) => parseFloat(el.getAttribute('style')?.match(/--cr9-logo-scale:\s*([0-9.]+)/)?.[1] ?? '1'))).toBeGreaterThan(1.03)
    const navigation = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
    await expect(navigation).toBeVisible()
    await expect(navigation.getByRole('button', { name: 'CRONOSSOM — ir para o início' }).locator('img')).toHaveCount(1)

    await navigation.getByRole('button', { name: 'Abrir menu' }).click()
    const dialog = page.getByRole('dialog', { name: 'Menu de navegação do CRONOSSOM' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)

    await navigation.getByRole('combobox', { name: 'Tema da interface' }).selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await navigation.getByRole('button', { name: 'Abrir menu' }).click()
    await page.getByRole('dialog').getByRole('button', { name: /Modelos/ }).click()
    await expect(page.getByRole('heading', { name: 'Meus modelos', exact: true })).toBeVisible()
    await expect(page.locator('.cr9-layout')).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(navigation).toBeVisible()
    expect(errors).toEqual([])
  })
}

test('V9: reduz movimento e preserva o acesso ao workspace', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/?cr-stage=v9')
  await expect(page.locator('.cr9-stage')).toBeVisible()
  await page.getByRole('button', { name: 'Pular introdução' }).click()
  await expect(page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })).toBeVisible()
  await expect(page.locator('.cr9-workspace-bridge')).toBeInViewport()
})

test('V9: URL de contingência mantém layout anterior', async ({ page }) => {
  await page.goto('/?cr-stage=legacy')
  await expect(page.locator('.cr9-stage')).toHaveCount(0)
  await expect(page.locator('.sidebar')).toBeVisible()
})
