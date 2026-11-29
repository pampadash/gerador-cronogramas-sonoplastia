import { test, expect } from './fixtures.ts'

// DA/UI-06C: navegação sem alteração dos fluxos de dados nem dos seis destinos.
test('DA/UI-06C: a navbar move um único indicador entre páginas internas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cr11-story')).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 900, behavior: 'instant' }))
  const nav = page.locator('.cr11-nav')
  await expect(nav).toBeVisible()
  await nav.getByRole('button', { name: 'Modelos' }).click()
  await expect(nav.getByRole('button', { name: 'Modelos' })).toHaveAttribute('aria-current', 'page')
  await expect(page.locator('.cr11-layout')).toHaveClass(/cr9-page-templates/)
  const indicator = nav.locator('.cr17-active-indicator')
  await expect(indicator).toHaveCount(1)
  await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
  await nav.getByRole('button', { name: 'Meus cronogramas' }).click()
  await expect(nav.getByRole('button', { name: 'Meus cronogramas' })).toHaveAttribute('aria-current', 'page')
  await expect(indicator).toHaveCount(1)
  await expect(page.locator('html')).not.toHaveAttribute('data-cr17-morph', /./)
  await expect(page.locator('.main-content .page-heading h1')).toBeFocused()
})

test('DA/UI-06C: CTA Home compartilha âncora com título Criar sem mudar a Hero', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const story = page.locator('.cr11-story')
  await expect(story).toHaveAttribute('data-ready', 'true')
  await expect(story).toHaveAttribute('data-motion', 'full')
  const button = page.locator('.cr10-chapter--one .cr10-primary')
  await expect(button).toBeVisible()
  await button.click()
  await expect(page.locator('.cr11-layout')).toHaveClass(/cr9-page-create/)
  await expect(page.locator('.main-content .page-heading h1')).toHaveText('Criar cronograma')
  await expect(page.locator('.main-content .page-heading h1')).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-cr17-morph', /./)
})

test('DA/UI-06C: redução de movimento dispensa snapshots e preserva navegação', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('.cr11-story')).toBeVisible()
  await page.evaluate(() => scrollTo({ top: 680, behavior: 'instant' }))
  const nav = page.locator('.cr11-nav')
  await expect(nav).toBeVisible()
  await nav.getByRole('button', { name: 'Configurações e backup' }).click()
  await expect(page.locator('.cr11-layout')).toHaveClass(/cr9-page-settings/)
  await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
  await expect(nav.locator('.cr17-active-indicator')).toHaveCount(1)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 2)
  expect(overflow).toBe(false)
})


// DA/UI-06D: a mesma faixa contém o indicador, sem snapshot independente.
for (const width of [1440, 390]) {
  test(`06D: entrada automática e indicador horizontal persistente ${width}px`, async ({ page }) => {
    test.setTimeout(90_000)
    await page.setViewportSize({ width, height: width === 1440 ? 900 : 844 })
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.addInitScript(() => {
      document.addEventListener('animationstart', event => {
        if (event.animationName === 'cr18-nav-arrive') document.documentElement.dataset.qaNavStarted = 'true'
      })
    })
    await page.goto('/', { waitUntil: 'domcontentloaded' })
    const nav = page.locator('.cr11-nav')
    await expect(nav).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-qa-nav-started', 'true')
    await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
    expect(await page.evaluate(() => scrollY)).toBe(0)
    const dimensions = await nav.evaluate(el => ({ w: el.clientWidth, h: el.clientHeight }))
    const indicator = nav.locator('.cr17-active-indicator')
    await expect(indicator).toHaveCount(1)
    await indicator.evaluate(el => el.setAttribute('data-qa-identity', 'original'))
    for (const target of ['Modelos', 'Configurações e backup', 'Criar cronograma', 'Meus cronogramas']) {
      await nav.getByRole('button', { name: target, exact: true }).click()
      await expect(nav.getByRole('button', { name: target, exact: true })).toHaveAttribute('aria-current', 'page')
      await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
      await expect(indicator).toHaveAttribute('data-qa-identity', 'original')
      await expect(indicator).toHaveCount(1)
      await expect.poll(() => indicator.evaluate(el => {
        const active = el.parentElement?.querySelector('[aria-current="page"]')
        if (!active) return Infinity
        const a = active.getBoundingClientRect(), b = el.getBoundingClientRect()
        return Math.max(Math.abs(a.left + 1 - b.left), Math.abs(a.width - 2 - b.width), Math.abs(a.top + 2 - b.top), Math.abs(a.height - 4 - b.height))
      })).toBeLessThanOrEqual(2)
      const stacking = await indicator.evaluate(el => {
        const active = el.parentElement?.querySelector('[aria-current="page"]')
        return !!active && Number(getComputedStyle(el).zIndex) < Number(getComputedStyle(active).zIndex) && getComputedStyle(el).viewTransitionName === 'none'
      })
      expect(stacking).toBe(true)
      expect(await nav.evaluate(el => ({ w: el.clientWidth, h: el.clientHeight }))).toEqual(dimensions)
      await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  })
}

test('06D: fallback sem View Transition preserva entrada, saída e último destino', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    Object.defineProperty(document, 'startViewTransition', { value: undefined, configurable: true })
    const original = Element.prototype.animate
    Element.prototype.animate = function (this: Element, frames, options) {
      if (this.matches('.cr11-layout .main-content,.cr11-layout .cr10-stage') && Array.isArray(frames)) {
        const first = frames[0], last = frames[frames.length - 1]
        if (first?.filter === 'blur(0px)' && last?.filter === 'blur(4px)') document.documentElement.dataset.qaRouteOut = 'true'
        if (first?.filter === 'blur(4px)' && last?.filter === 'blur(0px)') document.documentElement.dataset.qaRouteIn = 'true'
      }
      return original.call(this, frames, options)
    }
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const nav = page.locator('.cr11-nav')
  await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
  await nav.getByRole('button', { name: 'Modelos', exact: true }).click()
  await expect(page.locator('.cr11-layout')).toHaveClass(/cr9-page-templates/)
  await expect(page.locator('.main-content .page-heading h1')).toBeFocused()
  await expect(page.locator('html')).toHaveAttribute('data-qa-route-out', 'true')
  await expect(page.locator('html')).toHaveAttribute('data-qa-route-in', 'true')
  await nav.evaluate(el => {
    const find = (label: string) => el.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)
    find('Lixeira')?.click()
    find('Configurações e backup')?.click()
  })
  await expect(page.locator('.cr11-layout')).toHaveClass(/cr9-page-settings/)
  await expect(page.locator('.main-content .page-heading h1')).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
})

test('06D: snapshots de página usam fade-up/blur sem capturar o indicador isolado', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.addInitScript(() => {
    if (typeof document.startViewTransition !== 'function') return
    const original = document.startViewTransition.bind(document)
    document.startViewTransition = function (update) {
      const transition = original(update)
      void transition.ready.then(() => {
        const root = document.documentElement
        root.dataset.qaNativeOut = getComputedStyle(root, '::view-transition-old(root)').animationName
        root.dataset.qaNativeIn = getComputedStyle(root, '::view-transition-new(root)').animationName
        root.dataset.qaNativeNav = getComputedStyle(root, '::view-transition-group(cr18-navigation)').animationName
        const indicator = document.querySelector('.cr17-active-indicator')
        root.dataset.qaNativeIndicator = indicator ? getComputedStyle(indicator).viewTransitionName : 'missing'
      }, () => { document.documentElement.dataset.qaNativeOut = 'rejected' })
      return transition
    }
  })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const nav = page.locator('.cr11-nav')
  await expect(nav).toBeVisible()
  await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
  expect(await page.evaluate(() => typeof document.startViewTransition)).toBe('function')
  await nav.getByRole('button', { name: 'Modelos', exact: true }).click()
  await expect(page.locator('html')).toHaveAttribute('data-qa-native-out', 'cr18-route-out')
  await expect(page.locator('html')).toHaveAttribute('data-qa-native-in', 'cr18-route-in')
  await expect(page.locator('html')).toHaveAttribute('data-qa-native-nav', 'none')
  await expect(page.locator('html')).toHaveAttribute('data-qa-native-indicator', 'none')
  await expect(page.locator('.main-content .page-heading h1')).toBeFocused()
  await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
})
