import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'
import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { visualPages, visualViewports, openVisualPage } from './helpers/visual.ts'
import { dateA, startText, saveVersion, setText, primaryNavigation, destinationButton, expectDestination } from './helpers/app.ts'
import { newIndependent, scheduleName } from './helpers/history.ts'
import { moveScheduleToTrash, openTrash, selectPurgeMode, openPurgeReview, cancelOperation } from './helpers/trash.ts'
import { currentDraft, openRecoveryReview } from './helpers/recovery.ts'
import { readDatabase } from './helpers/storage.ts'

// Auditoria em movimento normal. Preservar o resultado integral original e
// exigir PASS positivo após revelação somente para os quatro alvos comprovados
// fora do viewport, ainda no envelope de entrada, antes/depois da varredura.
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const sizes = visualViewports
const animatedCatalogue = [
  '.saturday > .template-type', '.sunday > .template-type',
  'article:nth-child(1) > .template-card-body > .button-outline.button',
  'article:nth-child(2) > .template-card-body > .button-outline.button',
]
async function contrastState(page: Page, selector: string) {
  const control = page.locator(selector)
  if (await control.count() !== 1) return null
  return control.evaluate(node => {
    const rect = node.getBoundingClientRect()
    const ancestors = []
    for (let el: Element | null = node; el; el = el.parentElement) {
      const css = getComputedStyle(el)
      ancestors.push({ className: el.getAttribute('class'), opacity: Number(css.opacity), filter: css.filter,
        color: css.color, background: css.backgroundColor })
    }
    const card = node.closest('.template-card.cr11-observed')
    const cardRect = card?.getBoundingClientRect()
    const outside = (r: DOMRect) => r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth
    return { rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      inViewport: rect.width > 0 && rect.height > 0 && !outside(rect), ancestors, scrollY: window.scrollY,
      offscreenEnvelope: Boolean(card && cardRect && outside(rect) && outside(cardRect) &&
        !card.classList.contains('cr11-inview') && Number(getComputedStyle(card).opacity) < .999 &&
        getComputedStyle(card).filter !== 'none') }
  })
}
async function scan(page: Page, info: TestInfo, label: string) {
  const catalogue = label.startsWith('tela-create-') ? animatedCatalogue : []
  // Capture todos os alvos antes de qualquer rolagem; a medição sequencial
  // anterior já tinha revelado outros nós do mesmo cartão.
  const initial = await Promise.all(catalogue.map(async selector => ({ selector, state: await contrastState(page, selector) })))
  const result = await new AxeBuilder({ page }).withTags(tags).analyze()
  const afterScan = await Promise.all(catalogue.map(async selector => ({ selector, state: await contrastState(page, selector) })))
  const report = {
    stage: '027-D3A', label, title: info.title, viewport: page.viewportSize(),
    tags, tool: result.testEngine, timestamp: result.timestamp,
    violations: result.violations.map(rule => ({
      id: rule.id, impact: rule.impact, description: rule.description,
      help: rule.help, helpUrl: rule.helpUrl, tags: rule.tags,
      nodes: rule.nodes.map(node => ({ target: node.target, failureSummary: node.failureSummary })),
    })),
    incomplete: result.incomplete.map(rule => ({ id: rule.id, impact: rule.impact, nodes: rule.nodes.map(n => ({ target: n.target })) })),
    passes: result.passes.map(rule => rule.id),
    inapplicable: result.inapplicable.map(rule => rule.id),
    policy: 'Varredura original integral. Todas as violações confirmadas bloqueiam, salvo contraste dos quatro alvos do catálogo comprovadamente fora do viewport antes/depois da varredura e aprovado em reteste positivo após revelação natural. Inconclusivos exigem revisão humana.',
  }
  const file = info.outputPath('axe-audit.json')
  await writeFile(file, JSON.stringify(report, null, 2) + '\n', 'utf8')
  await info.attach('axe-audit', { path: file, contentType: 'application/json' })
  const unresolved: {rule: string; target: unknown; reason: string}[] = []
  const observations = []
  for (const rule of result.violations) for (const item of rule.nodes) {
    const selector = item.target.length === 1 && typeof item.target[0] === 'string' ? item.target[0] : null
    if (rule.id !== 'color-contrast' || !selector || !catalogue.includes(selector) ||
        !initial.find(o => o.selector === selector)?.state?.offscreenEnvelope ||
        !afterScan.find(o => o.selector === selector)?.state?.offscreenEnvelope ||
        initial.find(o => o.selector === selector)?.state?.scrollY !== afterScan.find(o => o.selector === selector)?.state?.scrollY) {
      unresolved.push({ rule: rule.id, target: item.target, reason: 'violação sem evidência de envelope fora do viewport' })
      continue
    }
    try {
      await page.locator(selector).scrollIntoViewIfNeeded({ timeout: 5000 })
      await expect.poll(async () => {
        const state = await contrastState(page, selector)
        return Boolean(state?.inViewport && state.ancestors.every(a => a.opacity >= .999 && a.filter === 'none'))
      }, { timeout: 5000 }).toBe(true)
      const revealed = await contrastState(page, selector)
      const retest = await new AxeBuilder({ page }).include(selector).withRules(['color-contrast']).analyze()
      const passed = retest.violations.length === 0 && retest.incomplete.length === 0 &&
        retest.passes.some(rule => rule.id === 'color-contrast' && rule.nodes.some(node =>
          node.target.length === 1 && node.target[0] === selector && node.any.some(check =>
            check.id === 'color-contrast' && typeof check.data?.contrastRatio === 'number' && check.data.contrastRatio >= 4.5)))
      observations.push({ selector, revealed, passed, retest: { violations: retest.violations,
        incomplete: retest.incomplete, passes: retest.passes, inapplicable: retest.inapplicable } })
      if (!passed) unresolved.push({ rule: rule.id, target: item.target, reason: 'sem PASS positivo de contraste após revelação' })
    } catch (error) {
      observations.push({ selector, error: String(error) })
      unresolved.push({ rule: rule.id, target: item.target, reason: String(error) })
    }
  }
  const diagnostic = info.outputPath('contrast-reveal.json')
  await writeFile(diagnostic, JSON.stringify({ label, initial, afterScan, observations, unresolved }, null, 2) + '\n', 'utf8')
  await info.attach('contrast-reveal', { path: diagnostic, contentType: 'application/json' })
  console.log(`D3A AXE ${label}: ${report.violations.length} regras na varredura original, ${unresolved.length} nós não resolvidos, ${report.incomplete.length} regras inconclusivas`)
  expect(Array.isArray(result.violations)).toBe(true)
  expect(unresolved, `${label}: violações sem resolução comprovada`).toEqual([])
}

async function focusSnapshot(page: Page) {
  return page.evaluate(() => {
    const node = document.activeElement
    return { tag: node?.tagName ?? null, role: node?.getAttribute('role') ?? null,
      label: node?.getAttribute('aria-label') ?? null,
      text: node?.textContent?.trim().slice(0, 100) ?? null }
  })
}

for (const target of visualPages) {
  for (const size of sizes) {
    test(`D3A axe: ${target.label} ${size.width}x${size.height}`, async ({ page }, info) => {
      await openVisualPage(page, target, size)
      await scan(page, info, `tela-${target.slug}-${size.width}`)
    })
  }
}

for (const size of sizes) {
  test(`D3A teclado: navegacao ${size.width}x${size.height}`, async ({ page }, info) => {
    await openVisualPage(page, visualPages[0], size)
    const nav = primaryNavigation(page)
    await expect(nav).toBeVisible()
    const strip = nav.locator('.cr11-links')
    await expect(strip.getByRole('button')).toHaveCount(6)
    const brand = nav.getByRole('button', { name: 'CRONOSSOM SONOPLASTIA — ir para o início', exact: true })
    // Tab real, sem focus() programático nem scroll forçado: a faixa deve revelar o destino.
    await page.keyboard.press('Tab')
    await expect(brand).toBeFocused()
    const first = await focusSnapshot(page)
    await expect(page.locator('.cr11-nav')).not.toHaveClass(/cr18-nav-arrival/)
    const order = []
    for (const target of visualPages) {
      await page.keyboard.press('Tab')
      const control = destinationButton(page, target.label)
      await expect(control).toBeFocused()
      await expect(control).toBeEnabled()
      await expect.poll(() => control.evaluate(node => {
        const rect = node.getBoundingClientRect()
        const strip = node.closest('.cr11-links')?.getBoundingClientRect()
        const x = rect.left + rect.width / 2
        const y = rect.top + rect.height / 2
        const hit = document.elementFromPoint(x, y)
        const css = getComputedStyle(node)
        return Boolean(strip && x >= strip.left && x <= strip.right &&
          x >= 0 && x < innerWidth && y >= 0 && y < innerHeight &&
          hit && node.contains(hit) && node.matches(':focus-visible') &&
          css.outlineStyle !== 'none' && parseFloat(css.outlineWidth) > 0)
      }), `${target.label}: foco visível e centro do controle acessível na faixa`).toBe(true)
      order.push(await focusSnapshot(page))
    }
    // Voltar de Configurações até Criar usando apenas Shift+Tab.
    for (const target of [...visualPages].reverse().slice(1, -1)) {
      await page.keyboard.press('Shift+Tab')
      await expect(destinationButton(page, target.label)).toBeFocused()
    }
    const create = destinationButton(page, 'Criar cronograma')
    await expect(create).toBeFocused()
    await page.keyboard.press('Enter')
    const heading = await expectDestination(page, 'Criar cronograma')
    await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
    await expect(heading).toBeFocused()
    const after = await focusSnapshot(page)
    const file = info.outputPath('keyboard-focus.json')
    await writeFile(file, JSON.stringify({ stage: '027-D3A', size, first, order, after, note: 'V11: seis destinos alcançados por Tab; Shift+Tab, Enter e foco H1 verificados' }, null, 2) + '\n', 'utf8')
    await info.attach('keyboard-focus', { path: file, contentType: 'application/json' })
    console.log(`D3A TECLADO ${size.width}: seis destinos e foco apos navegacao ${after.tag}`)
  })

  test(`D3A axe: confirmacao de purga ${size.width}x${size.height}`, async ({ page }, info) => {
    await startText(page, 'D3A — cronograma ficticio para auditoria de exclusao')
    await saveVersion(page)
    await moveScheduleToTrash(page, scheduleName(dateA))
    await page.setViewportSize(size)
    await openTrash(page)
    await selectPurgeMode(page, 'schedules')
    const before = await readDatabase(page)
    const dialog = await openPurgeReview(page, 1, 1, 0)
    await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
    await scan(page, info, `dialogo-purga-${size.width}`)
    await cancelOperation(dialog)
    expect(await readDatabase(page)).toEqual(before)
  })

  test(`D3A axe: confirmacao de recuperacao ${size.width}x${size.height}`, async ({ page }, info) => {
    await startText(page, 'D3A — rascunho ficticio de origem')
    const source = await currentDraft(page)
    await newIndependent(page)
    await setText(page, 'D3A — rascunho ficticio corrente')
    await page.setViewportSize(size)
    const before = await readDatabase(page)
    const dialog = await openRecoveryReview(page, source)
    await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
    await scan(page, info, `dialogo-recuperacao-${size.width}`)
    await cancelOperation(dialog)
    expect(await readDatabase(page)).toEqual(before)
  })
}
