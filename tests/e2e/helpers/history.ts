import type { Locator, Page } from '@playwright/test'
import type { ScheduleRecord, ScheduleVersionRecord } from '../../../src/backup/backupSchema.ts'
import { expect } from '../fixtures.ts'
import { dateField, navigate, setText, textField, waitSaved, saveVersion } from './app.ts'
import { activeDraft, activeDraftId, type DatabaseState } from './storage.ts'

export const scheduleName = (date: string) => `Cronograma ${date}`
export const scheduleCards = (page: Page) => page.locator('.schedule-list').getByRole('article')
export const searchBox = (page: Page) => page.getByRole('searchbox', { name: 'Buscar cronogramas', exact: true })
export const typeFilter = (page: Page) => page.getByRole('combobox', { name: 'Modelo da última versão ativa', exact: true })
export function scheduleCard(page: Page, name: string, model?: string, versions?: number) {
  let result = scheduleCards(page).filter({ has: page.getByRole('heading', { name, exact: true }) })
  if (model) result = result.filter({ has: page.getByText(model, { exact: true }) })
  if (versions !== undefined) result = result.filter({ has: page.getByText(`${versions} ${versions === 1 ? 'versão' : 'versões'}`, { exact: true }) })
  return result
}
export async function openScheduleList(page: Page, count?: number) {
  await navigate(page, 'Meus cronogramas')
  const back = page.getByRole('button', { name: '← Voltar para Meus cronogramas', exact: true })
  if (await back.isVisible()) await back.click()
  const refresh = page.getByRole('button', { name: 'Atualizar cronogramas', exact: true })
  await expect(refresh).toBeEnabled()
  await refresh.click()
  await expect(refresh).toBeEnabled()
  await expect(page.getByText('Lendo os cronogramas salvos neste dispositivo…', { exact: true })).toHaveCount(0)
  if (count !== undefined) await expect(scheduleCards(page)).toHaveCount(count)
}
export async function newIndependent(page: Page) {
  await waitSaved(page)
  const previous = await activeDraftId(page)
  const button = page.getByRole('button', { name: 'Novo cronograma independente', exact: true })
  await expect(button).toBeEnabled()
  await button.click()
  await expect.poll(() => activeDraftId(page)).not.toBe(previous)
  await expect(textField(page)).toHaveValue('')
  await expect.poll(async () => (await activeDraft(page))?.contents.freeText?.text, { timeout: 10_000 }).toBe('')
  await waitSaved(page)
  return activeDraftId(page)
}
export async function createText(page: Page, text: string, date: string) {
  await newIndependent(page)
  await setText(page, text, date)
  await saveVersion(page)
}
export async function openHistory(page: Page, target: Locator) {
  await expect(target).toHaveCount(1)
  await target.getByRole('button', { name: 'Consultar cronograma e versões →', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Histórico de versões', exact: true })).toBeVisible()
}
export async function selectVersion(page: Page, number: number | 'latest') {
  const name = number === 'latest' ? /^Versão mais recente\b/ : new RegExp(`^Versão ${number}\\b`)
  const button = page.getByRole('button', { name })
  await expect(button).toHaveCount(1)
  await button.click()
  await expect(button).toHaveAttribute('aria-pressed', 'true')
}
export async function openDuplicate(page: Page, target: Locator = page.locator('.history-version-actions')) {
  await target.getByRole('button', { name: 'Duplicar cronograma…', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Duplicar cronograma', exact: true })
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('radio', { name: /^Somente a versão selecionada/ })).toBeChecked()
  return dialog
}
export async function selectAllVersions(dialog: Locator) {
  const all = dialog.getByRole('radio', { name: /^Todo o histórico ativo/ })
  await all.check()
  await expect(all).toBeChecked()
}
export const duplicateConfirm = (dialog: Locator) => dialog.getByRole('button', { name: 'Confirmar duplicação', exact: true })
export async function confirmDuplicate(page: Page, dialog: Locator, copyName: string) {
  await duplicateConfirm(dialog).click()
  await expect(dialog).toHaveCount(0, { timeout: 10_000 })
  await expect(page.getByRole('status').filter({ hasText: `Cronograma "${copyName}" criado. O original foi preservado.` })).toBeVisible()
}
export async function expectDuplicateBlocked(dialog: Locator, message: RegExp) {
  await duplicateConfirm(dialog).click()
  await expect(dialog.getByRole('alert')).toContainText(message, { timeout: 10_000 })
  await expect(dialog).toBeVisible()
}
export async function cancelDuplicate(dialog: Locator) {
  await dialog.getByRole('button', { name: 'Cancelar', exact: true }).click()
  await expect(dialog).toHaveCount(0)
}
export const activeSchedules = (state: DatabaseState) => state.schedules.filter(s => s.deletedAt == null)
export function activeVersions(state: DatabaseState, scheduleId: string) {
  return state.versions.filter(v => v.scheduleId === scheduleId && v.deletedAt == null).sort((a,b) => a.createdAt.localeCompare(b.createdAt))
}
export function expectOriginalPreserved(before: DatabaseState, after: DatabaseState) {
  for (const s of before.schedules) expect(after.schedules.find(item => item.id === s.id)).toEqual(s)
  for (const v of before.versions) expect(after.versions.find(item => item.id === v.id)).toEqual(v)
  expect(after.drafts).toEqual(before.drafts)
  expect(after.customTemplates).toEqual(before.customTemplates)
}
export function expectCopy(before: DatabaseState, after: DatabaseState, source: ScheduleRecord, versions: ScheduleVersionRecord[]) {
  expectOriginalPreserved(before, after)
  expect(after.schedules).toHaveLength(before.schedules.length + 1)
  expect(after.versions).toHaveLength(before.versions.length + versions.length)
  const copy = after.schedules.find(s => !before.schedules.some(old => old.id === s.id))
  expect(copy).toBeDefined()
  if (!copy) throw new Error('Cópia ausente')
  expect(copy).toMatchObject({ name: `${source.name} (Cópia)`, deletedAt: null })
  const actual = activeVersions(after, copy.id)
  expect(actual).toHaveLength(versions.length)
  for (let i = 0; i < actual.length; i++) {
    expect(actual[i].id).not.toBe(versions[i].id)
    expect(actual[i]).toMatchObject({ scheduleId: copy.id, date: versions[i].date, sourceTemplateId: versions[i].sourceTemplateId, deletedAt: null })
    expect(actual[i].content).toEqual(versions[i].content)
    if (i > 0) expect(actual[i].createdAt > actual[i-1].createdAt).toBe(true)
  }
  expect(new Set(after.versions.map(v => v.id)).size).toBe(after.versions.length)
  return copy
}
export const conductor = (page: Page) => page.getByLabel('Regência', { exact: true })
export const fragment = (page: Page) => page.getByRole('textbox', { name: 'Trecho 1', exact: true })
export async function waitVisual(page: Page, date: string, value: string, literal?: string) {
  await expect(dateField(page)).toHaveValue(date)
  await expect(conductor(page)).toHaveValue(value)
  if (literal !== undefined) await expect(fragment(page)).toHaveValue(literal)
  await expect.poll(async () => {
    const draft = await activeDraft(page)
    return { date: draft?.date, mode: draft?.activeMode, value: (draft?.contents.visual?.values.conductor as { value?: string } | undefined)?.value === value, literal: literal === undefined || draft?.contents.visual?.freeTextBlocks?.includes(literal) }
  }, { timeout: 10_000 }).toEqual({ date, mode: 'visual', value: true, literal: true })
  await waitSaved(page)
}
