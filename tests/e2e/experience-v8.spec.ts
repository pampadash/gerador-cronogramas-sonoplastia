import { expect, test } from './fixtures.ts'

// Isolado: a Home padrão e seus seletores antigos não são modificados.
for (const size of [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
  test(`07.08 V8 opt-in: intro, menu, ações e responsividade ${size.width}`, async ({ page }) => {
    test.setTimeout(90_000)
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    await page.setViewportSize(size)
    await page.goto('/?cr-stage=v8', { waitUntil: 'domcontentloaded' })
    const stage = page.locator('.cr8-stage')
    await expect(stage).toBeVisible()
    await expect(page.getByRole('heading', { level: 1, name: 'O tempo encontra o som.' })).toBeVisible()
    await expect(page.locator('.sidebar')).toBeHidden()
    await expect(page.locator('.cr8-topnav nav')).toHaveCount(0)
    const measurements = await stage.evaluate((el) => ({ height: el.getBoundingClientRect().height, viewport: innerHeight, overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth }))
    expect(measurements.height).toBeGreaterThanOrEqual(measurements.viewport - 1)
    expect(measurements.overflow).toBeLessThanOrEqual(1)

    await page.getByRole('button', { name: 'Pular abertura' }).click()
    // Diagnóstico em etapas: persistência, classe visível e role acessível.
    await expect.poll(() => page.evaluate(() => sessionStorage.getItem('cronossom:v8-intro-seen'))).toBe('yes')
    await expect(page.locator('.cr8-topnav')).toHaveClass(/cr8-topnav--visible/)
    const nav = page.getByRole('navigation', { name: 'Navegação contextual' })
    await expect(nav).toBeVisible()
    await nav.getByRole('button', { name: /Menu/ }).click()
    const dialog = page.getByRole('dialog', { name: 'Navegação do CRONOSSOM' })
    await expect(dialog).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(dialog).toHaveCount(0)
    await nav.getByRole('combobox', { name: 'Tema da interface' }).selectOption('light')
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light')
    await nav.getByRole('button', { name: /Menu/ }).click()
    await page.getByRole('dialog').getByRole('button', { name: /Meus modelos/ }).click()
    await expect(page.getByRole('heading', { level: 1, name: 'Meus modelos' })).toBeVisible()
    expect(errors).toEqual([])
  })
}
