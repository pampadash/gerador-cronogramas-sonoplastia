import type { Locator, Page } from '@playwright/test'
import type { ScheduleVersionRecord } from '../../../src/backup/backupSchema.ts'
import { expect } from '../fixtures.ts'
import { navigate, confirmOperation } from './app.ts'
import { openScheduleList, scheduleCard, openHistory, selectVersion, activeSchedules } from './history.ts'
import { readDatabase, type DatabaseState } from './storage.ts'

export const staleTrash = /A lixeira mudou desde a confirmação/
export const scheduleLimit = /Limite de 10 cronogramas ativos atingido/
export const versionLimit = /Limite de 10 versões ativas atingido/
export const modes = { selected: 'Selecionar itens manualmente', schedules: 'Todos os cronogramas excluídos', versions: 'Todas as versões excluídas individualmente', all: 'Tudo da lixeira' } as const
export const purgeButton = (page: Page) => page.getByRole('button', { name: 'Excluir selecionados definitivamente', exact: true })
export const cancelButton = (dialog: Locator) => dialog.getByRole('button', { name: 'Cancelar', exact: true })
export async function navigateResponsive(page: Page, label: string) {
  const desktop = page.getByRole('navigation', { name: 'Navegação principal', exact: true })
  if (await desktop.isVisible()) await navigate(page, label)
  else {
    await page.getByRole('button', { name: 'Abrir menu', exact: true }).click()
    await page.getByRole('navigation', { name: 'Menu móvel', exact: true }).getByRole('button', { name: label, exact: true }).click()
    await expect(page.getByRole('heading', { level: 1, name: label === 'Início' ? 'Visão geral' : label, exact: true })).toBeVisible()
  }
}
export async function expectSelectionCount(page: Page, schedules: number, versions: number) {
  await expect(page.getByRole('group', { name: 'O que deseja excluir definitivamente?', exact: true }).getByRole('status')).toHaveText(`${schedules} cronograma(s) e ${versions} versão(ões) selecionados.`)
  if (schedules + versions === 0) await expect(purgeButton(page)).toBeDisabled()
  else await expect(purgeButton(page)).toBeEnabled()
}
export async function refreshTrash(page: Page) {
  const refresh = page.getByRole('button', { name: 'Atualizar lixeira', exact: true })
  await expect(refresh).toBeEnabled()
  await refresh.click()
  await expect(refresh).toBeEnabled()
  await expect(page.getByText('Carregando lixeira...', { exact: true })).toHaveCount(0)
  await expect(page.getByRole('radio', { name: modes.selected, exact: true })).toBeChecked()
  await expectSelectionCount(page, 0, 0)
}
export async function openTrash(page: Page) {
  await navigateResponsive(page, 'Lixeira')
  await refreshTrash(page)
}
export function deletedScheduleCard(page: Page, name: string) {
  return page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) }).filter({ has: page.getByRole('button', { name: 'Restaurar cronograma', exact: true }) })
}
export function deletedVersionCard(page: Page, name: string) {
  return page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) }).filter({ has: page.getByRole('button', { name: 'Restaurar versão', exact: true }) })
}
export async function deletedVersionRow(page: Page, version: ScheduleVersionRecord) {
  const state = await readDatabase(page)
  const parent = state.schedules.find(s => s.id === version.scheduleId)
  expect(parent?.deletedAt).toBeNull()
  if (!parent) throw new Error('Cronograma pai ausente')
  const ordered = state.versions.filter(v => v.scheduleId === parent.id && v.deletedAt != null).sort((a,b) => b.createdAt.localeCompare(a.createdAt))
  const index = ordered.findIndex(v => v.id === version.id)
  expect(index).toBeGreaterThanOrEqual(0)
  expect(new Set(ordered.map(v => v.createdAt)).size).toBe(ordered.length)
  const card = deletedVersionCard(page, parent.name)
  await expect(card).toHaveCount(1)
  const rows = card.locator('.history-version-option')
  await expect(rows).toHaveCount(ordered.length)
  // A interface não expõe IDs; ordem de criação decrescente, data e horário de cada linha são conferidos.
  for (let i = 0; i < ordered.length; i++) {
    const timestamp = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'America/Belem' }).format(new Date(ordered[i].createdAt))
    await expect(rows.nth(i).locator('strong')).toHaveText(ordered[i].date)
    await expect(rows.nth(i).getByText(`Criada em ${timestamp}`, { exact: true })).toBeVisible()
  }
  return rows.nth(index)
}
export async function moveScheduleToTrash(page: Page, name: string) {
  await openScheduleList(page)
  const card = scheduleCard(page, name)
  await expect(card).toHaveCount(1)
  await card.getByRole('button', { name: 'Excluir cronograma e versões', exact: true }).click()
  await confirmOperation(page, 'Mover cronograma para a lixeira?', 'Mover para a lixeira')
  await expect(card).toHaveCount(0)
}
export async function moveVersionToTrash(page: Page, name: string, version: number | 'latest') {
  await openScheduleList(page)
  await openHistory(page, scheduleCard(page, name))
  await selectVersion(page, version)
  await page.getByRole('button', { name: 'Mover versão para a Lixeira', exact: true }).click()
  await confirmOperation(page, 'Mover versão para a lixeira?', 'Mover versão')
}
export async function openOperation(page: Page, trigger: Locator, title: string) {
  await expect(trigger).toHaveCount(1)
  await trigger.click()
  const dialog = page.getByRole('dialog', { name: title, exact: true })
  await expect(dialog).toBeVisible()
  return dialog
}
export async function cancelOperation(dialog: Locator) {
  await cancelButton(dialog).click()
  await expect(dialog).toHaveCount(0)
}
export async function expectOperationBlocked(dialog: Locator, confirm: string, reason: RegExp) {
  await dialog.getByRole('button', { name: confirm, exact: true }).click()
  await expect(dialog.getByRole('alert')).toContainText(reason, { timeout: 10_000 })
  await expect(dialog).toBeVisible()
}
export async function restoreSchedule(page: Page, name: string) {
  const card = deletedScheduleCard(page, name)
  await expect(card).toHaveCount(1)
  await card.getByRole('button', { name: 'Restaurar cronograma', exact: true }).click()
  await confirmOperation(page, 'Restaurar cronograma?', 'Restaurar cronograma')
  await expect(page.getByRole('status').filter({ hasText: `Cronograma "${name}" restaurado.` })).toBeVisible()
  await expect(card).toHaveCount(0)
}
export async function restoreVersion(page: Page, version: ScheduleVersionRecord) {
  const row = await deletedVersionRow(page, version)
  await row.getByRole('button', { name: 'Restaurar versão', exact: true }).click()
  await confirmOperation(page, 'Restaurar versão?', 'Restaurar versão')
  await expect(page.getByRole('status').filter({ hasText: 'Versão restaurada em' })).toBeVisible()
  expect((await readDatabase(page)).versions.find(v => v.id === version.id)?.deletedAt).toBeNull()
}
export async function selectPurgeMode(page: Page, mode: keyof typeof modes) {
  const radio = page.getByRole('radio', { name: modes[mode], exact: true })
  await radio.check()
  await expect(radio).toBeChecked()
}
export async function openPurgeReview(page: Page, schedules: number, versions: number, individual: number) {
  await expectSelectionCount(page, schedules, versions)
  const dialog = await openOperation(page, purgeButton(page), 'Confirmar exclusão definitiva?')
  await expect(dialog).toContainText(`Excluir definitivamente ${schedules} cronograma(s) e ${versions} versão(ões), incluindo ${individual} versão(ões) individual(is).`)
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.', { exact: true })).toBeVisible()
  return dialog
}
export async function confirmPurge(page: Page, schedules: number, versions: number) {
  await confirmOperation(page, 'Confirmar exclusão definitiva?', 'Excluir definitivamente')
  await expect(page.getByRole('status').filter({ hasText: `${schedules} cronograma(s) e ${versions} versão(ões) excluídos permanentemente.` })).toBeVisible()
  await expectSelectionCount(page, 0, 0)
  await expect(page.getByRole('radio', { name: modes.selected, exact: true })).toBeChecked()
}
export function expectUnrelatedPreserved(before: DatabaseState, after: DatabaseState, removedSchedules: string[] = [], removedVersions: string[] = [], changedParents: string[] = [], changedVersions: string[] = []) {
  expect(after.schedules.map(s => s.id).sort()).toEqual(before.schedules.filter(s => !removedSchedules.includes(s.id)).map(s => s.id).sort())
  expect(after.versions.map(v => v.id).sort()).toEqual(before.versions.filter(v => !removedVersions.includes(v.id)).map(v => v.id).sort())
  for (const s of before.schedules.filter(s => !removedSchedules.includes(s.id))) {
    const actual = after.schedules.find(a => a.id === s.id)
    if (changedParents.includes(s.id)) {
      expect(actual?.updatedAt).toBeDefined()
      expect(actual!.updatedAt > s.updatedAt).toBe(true)
      expect(actual).toEqual({ ...s, updatedAt: actual!.updatedAt, deletedAt: actual!.deletedAt })
    } else expect(actual).toEqual(s)
  }
  for (const v of before.versions.filter(v => !removedVersions.includes(v.id))) {
    const actual = after.versions.find(a => a.id === v.id)
    if (changedVersions.includes(v.id)) expect(actual).toEqual({ ...v, deletedAt: actual?.deletedAt })
    else expect(actual).toEqual(v)
  }
  expect(after.drafts).toEqual(before.drafts)
  expect(after.customTemplates).toEqual(before.customTemplates)
}
export async function expectHomeActivity(page: Page, state: DatabaseState) {
  const active = activeSchedules(state).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
  const summary = page.getByRole('region', { name: 'Resumo do espaço de trabalho', exact: true })
  const card = summary.getByRole('article').filter({ has: page.getByText('Meus cronogramas', { exact: true }) })
  await expect(card.locator('.stat-value')).toHaveText(String(active.length))
  const items = page.locator('.recent-section .action-grid .action-card')
  await expect(items).toHaveCount(Math.min(3, active.length))
  await expect(items.locator('strong')).toHaveText(active.slice(0,3).map(s => s.name))
  expect(new Set(active.slice(0,3).map(s => s.id)).size).toBe(Math.min(3, active.length))
}
export async function expectDialogGeometry(dialog: Locator) {
  await expect(dialog).toBeVisible()
  const bounds = await dialog.evaluate(el => {
    const r = el.getBoundingClientRect()
    return { left: r.left, right: r.right, width: innerWidth, scroll: el.scrollWidth, client: el.clientWidth }
  })
  expect(bounds.left).toBeGreaterThanOrEqual(-1)
  expect(bounds.right).toBeLessThanOrEqual(bounds.width + 1)
  expect(bounds.scroll).toBeLessThanOrEqual(bounds.client + 1)
  for (const button of await dialog.getByRole('button').all()) {
    await button.scrollIntoViewIfNeeded()
    const r = await button.boundingBox()
    expect(r).not.toBeNull()
    expect(r!.width).toBeGreaterThan(0)
    expect(r!.x).toBeGreaterThanOrEqual(-1)
    expect(r!.x + r!.width).toBeLessThanOrEqual(bounds.width + 1)
    await expect(button).toBeInViewport()
  }
}
