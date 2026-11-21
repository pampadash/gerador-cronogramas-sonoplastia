import AxeBuilder from '@axe-core/playwright'
import { writeFile } from 'node:fs/promises'
import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { visualPages, visualViewports, openVisualPage } from './helpers/visual.ts'
import { dateA, startText, saveVersion, setText } from './helpers/app.ts'
import { newIndependent, scheduleName } from './helpers/history.ts'
import { moveScheduleToTrash, openTrash, selectPurgeMode, openPurgeReview, cancelOperation } from './helpers/trash.ts'
import { currentDraft, openRecoveryReview } from './helpers/recovery.ts'
import { readDatabase } from './helpers/storage.ts'

// Baseline inventarial: violações detectadas são relatadas, não ocultadas nem
// convertidas em reprovação automática antes da triagem D3B.
const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']
const sizes = visualViewports

async function scan(page: Page, info: TestInfo, label: string) {
  const result = await new AxeBuilder({ page }).withTags(tags).analyze()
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
    policy: 'Inventário axe não bloqueante; falhas de execução e verificações de teclado continuam bloqueantes. Auditoria humana WCAG pendente.',
  }
  const file = info.outputPath('axe-audit.json')
  await writeFile(file, JSON.stringify(report, null, 2) + '\n', 'utf8')
  await info.attach('axe-audit', { path: file, contentType: 'application/json' })
  console.log(`D3A AXE ${label}: ${report.violations.length} regras com violação, ${report.incomplete.length} inconclusivas; ${file}`)
  expect(Array.isArray(result.violations)).toBe(true)
  // 027-D3B: as duas regras corrigidas tornam-se gates de regressao.
  const regressions = result.violations.filter(rule =>
    rule.id === 'color-contrast' || rule.id === 'label-content-name-mismatch')
  expect(regressions, `${label}: regressao axe de contraste/nome acessivel`).toEqual([])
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
    await page.keyboard.press('Tab')
    const first = await focusSnapshot(page)
    expect(first.tag).not.toBe('BODY')
    if (size.width <= 760) {
      const trigger = page.getByRole('button', { name: 'Abrir menu', exact: true })
      await trigger.focus()
      await page.keyboard.press('Enter')
      const menu = page.getByRole('navigation', { name: 'Menu móvel', exact: true })
      await expect(menu).toBeVisible()
      const create = menu.getByRole('button', { name: 'Criar cronograma', exact: true })
      await create.focus()
      await page.keyboard.press('Enter')
    } else {
      const nav = page.getByRole('navigation', { name: 'Navegação principal', exact: true })
      const create = nav.getByRole('button', { name: 'Criar cronograma', exact: true })
      await create.focus()
      await page.keyboard.press('Enter')
    }
    await expect(page.getByRole('heading', { level: 1, name: 'Criar cronograma', exact: true })).toBeVisible()
    const after = await focusSnapshot(page)
    const file = info.outputPath('keyboard-focus.json')
    await writeFile(file, JSON.stringify({ stage: '027-D3A', size, first, after, note: 'Foco após navegação registrado para triagem DYN-010' }, null, 2) + '\n', 'utf8')
    await info.attach('keyboard-focus', { path: file, contentType: 'application/json' })
    console.log(`D3A TECLADO ${size.width}: foco apos navegacao ${after.tag}`)
    if (size.width <= 760) {
      expect(after.tag, 'O foco apos navegacao pelo menu movel deve voltar ao titulo H1').toBe('H1')
    }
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
