import { expect, test } from './fixtures.ts'

// Não pressupõe FPS de hardware. Mede a progressão real das propriedades CSS
// no Chromium E2E, o que os antigos testes de presença não cobriam.
test('DA/UI-06B.1: scroll gradual, marca desce com rotação 3D e navbar expande automaticamente', async ({ page }) => {
  test.setTimeout(150_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.setViewportSize({ width: 1440, height: 900 })
  // Separa resposta HTTP do carregamento de módulos e da montagem do React.
  // Uma falha em cada etapa terá seu próprio passo no relatório/trace.
  const response = await test.step('Servidor entrega a página inicial', () =>
    page.goto('/', { waitUntil: 'commit', timeout: 60_000 }))
  expect(response?.status()).toBeLessThan(400)
  const story = page.locator('.cr11-story')
  const brand = page.locator('.cr10-sculpture-front')
  const nav = page.locator('.cr11-nav')
  await test.step('React monta a Hero V11', async () => {
    await expect(story).toBeVisible({ timeout: 60_000 })
  })
  // Evita enviar o primeiro evento antes de o controlador de scroll estar pronto.
  await expect(story).toHaveAttribute('data-ready', 'true')
  await expect(story).toHaveAttribute('data-motion', 'full')
  await expect(nav).toBeVisible()
  await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
  expect(await page.evaluate(() => window.scrollY)).toBe(0)
  await expect(nav).toHaveCSS('opacity', '1')
  const height = await story.evaluate(el => el.getBoundingClientRect().height)
  expect(height).toBeGreaterThan(6 * 900)

  // A roda precisa mover a página real, não apenas atualizar uma variável CSS.
  // Se o navegador perder o primeiro pulso durante o arranque, repete UMA vez;
  // se continuar sem movimento, o teste falha e preserva a evidência.
  await page.mouse.move(500, 400)
  let wheelMoved = false
  for (let attempt = 0; attempt < 2; attempt++) {
    await page.mouse.wheel(0, 260)
    try {
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 3000 }).toBeGreaterThan(20)
      wheelMoved = true
      break
    } catch {
      // Um único segundo pulso é permitido para o aquecimento do navegador.
    }
  }
  expect(wheelMoved).toBe(true)
  await expect.poll(() => story.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--cr10-p'))), { timeout: 8000 }).toBeGreaterThan(.015)
  const first = await story.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--cr10-p')))
  expect(first).toBeLessThan(.13)

  await page.evaluate(() => window.scrollTo({ top: 220, behavior: 'instant' }))
  await expect(nav).toBeVisible()
  const earlyWidth = await nav.evaluate(el => el.getBoundingClientRect().width)
  const earlyDown = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-down')))
  const earlyAngle = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  await expect(brand).toHaveAttribute('src', '/cronossom-logo.svg')
  // A expansão inicial terminou; o scroll não pode alterar as medidas da barra.
  await expect(nav).not.toHaveClass(/cr18-nav-arrival/)

  await page.evaluate(() => {
    const el = document.querySelector('.cr11-story') as HTMLElement
    window.scrollTo({ top: Math.round((el.offsetHeight - innerHeight) * .40), behavior: 'instant' })
  })
  // A marca usa amortecimento via rAF: >.36 é cedo demais para exigir 5 px.
  // Aguarda o progresso real aproximar-se do destino de 40% antes de medir.
  await expect.poll(() => story.evaluate(el => Number((el as HTMLElement).style.getPropertyValue('--cr10-p'))), { timeout: 10000 }).toBeGreaterThan(.395)
  const lateDown = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-down')))
  const lateAngle = await story.evaluate(el => Number.parseFloat((el as HTMLElement).style.getPropertyValue('--cr16c-mark-rotate-y')))
  const lateWidth = await nav.evaluate(el => el.getBoundingClientRect().width)
  expect(lateDown).toBeGreaterThan(earlyDown + 5)
  expect(lateAngle).toBeGreaterThan(earlyAngle + 65)
  expect(Math.abs(lateWidth - earlyWidth)).toBeLessThanOrEqual(1)
  await expect(nav).not.toHaveClass(/cr18-nav-arrival/)
  expect(lateWidth).toBeGreaterThan(780)
  expect(lateWidth).toBeLessThanOrEqual(980)
  expect(Number(await nav.evaluate(el => getComputedStyle(el).opacity))).toBeGreaterThan(.95)
})

test('07.12: a escolha explícita restaura a progressão mesmo com redução do sistema', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  const story = page.locator('.cr11-story')
  const before = await story.evaluate(el => el.getBoundingClientRect().height)
  await page.getByRole('button', { name: 'Ativar animações nesta sessão' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-cr-motion','full')
  await expect.poll(() => story.evaluate(el => el.getBoundingClientRect().height)).toBeGreaterThan(before * 5)

  // A ativação dos efeitos não deve saltar automaticamente a página.
  await expect.poll(() =>
    page.evaluate(() => window.scrollY)
  ).toBeLessThan(10)

  // A posição desejada considera a origem real da narrativa.
  const desiredTop = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('.cr11-story')
    if (!el) throw new Error('Narrativa V11 não encontrada')

    const storyTop = el.getBoundingClientRect().top + window.scrollY
    const travel = el.offsetHeight - window.innerHeight
    const top = Math.round(storyTop + travel * 0.35)

    window.scrollTo({ top, behavior: 'instant' })
    return top
  })

  // Verifica o deslocamento físico, não apenas o capítulo indicado.
  await expect.poll(() =>
    page.evaluate(() => window.scrollY)
  ).toBeGreaterThan(desiredTop - 5)

  await expect.poll(() =>
    page.evaluate(() => window.scrollY)
  ).toBeLessThan(desiredTop + 5)

  const progress = () => story.evaluate(el =>
    Number((el as HTMLElement).style.getPropertyValue('--cr10-p'))
  )

  await expect.poll(progress).toBeGreaterThan(0.31)
  await expect.poll(progress).toBeLessThan(0.55)
  await expect(story).toHaveAttribute('data-chapter', '2')
})

test('07.12: Lixeira e importação têm superfícies coerentes em tema escuro', async ({ page }) => {
  test.setTimeout(90_000)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await page.evaluate(() => window.scrollTo({ top: 690, behavior: 'instant' }))
  const nav = page.getByRole('navigation', { name: 'Navegação principal CRONOSSOM' })
  await expect(nav).toBeVisible()
  await nav.getByRole('combobox', { name: 'Tema da interface' }).selectOption('dark')
  await nav.getByRole('button', { name: 'Lixeira', exact: true }).click()
  await expect(page.locator('.history-header')).toBeVisible()
  const css = await page.locator('.history-header').evaluate((el) => {
    const h = el.querySelector('h2')
    return { background: getComputedStyle(el).backgroundColor, heading: h ? getComputedStyle(h).color : '' }
  })
  expect(css.background).not.toBe('rgb(255, 255, 255)')
  expect(css.heading).not.toBe('rgb(255, 255, 255, 0)')
  await nav.getByRole('button', { name: 'Configurações e backup', exact: true }).click()
  await expect(page.locator('.backup-analysis-panel')).toBeVisible()
  const bg = await page.locator('.backup-analysis-panel').first().evaluate(el => getComputedStyle(el).backgroundColor)
  expect(bg).not.toBe('rgb(255, 255, 255)')
})
