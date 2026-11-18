import { readFile } from 'node:fs/promises'
import type { Page } from '@playwright/test'
import { expect, testOrigin } from '../fixtures.ts'
import { activeDraft, readDatabase } from './storage.ts'

export const dateA = '2026-11-21'
export const dateB = '2026-11-28'
export const savedMessage = 'Rascunho salvo neste dispositivo.'
export const failedMessage = 'Não foi possível salvar. Suas alterações podem não estar persistidas; exporte o conteúdo em memória antes de recarregar ou sair.'

export async function home(page: Page) {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Visão geral', exact: true })).toBeVisible()
  // Wait for the initial DB read, not just the React heading.
  await expect(page.getByText('Carregando cronogramas…', { exact: true })).toHaveCount(0)
  await expect.poll(async () => (await readDatabase(page)).schedules.length).toBeGreaterThanOrEqual(0)
}
export async function navigate(page: Page, label: string) {
  const nav = page.getByRole('navigation', { name: 'Navegação principal', exact: true })
  await nav.getByRole('button', { name: label, exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: label === 'Início' ? 'Visão geral' : label, exact: true })).toBeVisible()
}
export const textField = (page: Page) => page.getByPlaceholder('Digite ou cole aqui o cronograma...', { exact: true })
export const dateField = (page: Page) => page.getByLabel('Data da programação', { exact: true })
export async function waitSaved(page: Page) {
  await expect(page.getByText(savedMessage, { exact: true })).toBeVisible({ timeout: 10_000 })
}
export async function waitText(page: Page, text: string, date: string = dateA) {
  await expect.poll(async () => {
    const draft = await activeDraft(page)
    return { text: draft?.contents.freeText?.text, date: draft?.date }
  }, { timeout: 10_000 }).toEqual({ text, date })
  await waitSaved(page)
}
export async function openEditor(page: Page) {
  await navigate(page, 'Criar cronograma')
  await waitSaved(page)
}
export async function startText(page: Page, text: string) {
  await home(page)
  await openEditor(page)
  await page.getByRole('button', { name: 'Texto livre', exact: true }).click()
  await dateField(page).fill(dateA)
  await textField(page).fill(text)
  await waitText(page, text)
}
export async function setText(page: Page, text: string, date = dateA) {
  await dateField(page).fill(date)
  await textField(page).fill(text)
  await waitText(page, text, date)
}
export async function reviewVersion(page: Page) {
  await page.getByRole('button', { name: 'Salvar nova versão', exact: true }).click()
  const dialog = page.getByRole('dialog', { name: 'Revisar nova versão', exact: true })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Confirmar salvamento', exact: true }).click()
  return dialog
}
export async function saveVersion(page: Page, identical = false) {
  const dialog = await reviewVersion(page)
  await expect(dialog).toHaveCount(0, { timeout: 10_000 })
  await expect(page.getByText(identical ? 'Nenhuma alteração nova foi detectada. O histórico foi mantido sem duplicação.' : 'Nova versão salva no histórico. O rascunho editável continua separado.', { exact: true })).toBeVisible()
  await waitSaved(page)
}
export async function blockedVersion(page: Page, reason: RegExp) {
  const dialog = await reviewVersion(page)
  await expect(dialog.getByRole('alert')).toContainText(reason, { timeout: 10_000 })
  await expect(page.getByText(failedMessage, { exact: true })).toBeVisible()
  await dialog.getByRole('button', { name: 'Voltar e editar', exact: true }).click()
  await expect(dialog).toHaveCount(0)
}
export function card(page: Page, name: string) {
  return page.getByRole('article').filter({ has: page.getByRole('heading', { name, exact: true }) })
}
export async function history(page: Page, name = `Cronograma ${dateA}`) {
  await navigate(page, 'Meus cronogramas')
  await card(page, name).getByRole('button', { name: 'Consultar cronograma e versões →', exact: true }).click()
  await expect(page.getByRole('heading', { name: 'Histórico de versões', exact: true })).toBeVisible()
}
export async function editSelected(page: Page) {
  await page.getByRole('button', { name: 'Editar / restaurar esta versão em novo rascunho →', exact: true }).click()
  await expect(page.getByRole('heading', { level: 1, name: 'Criar cronograma' })).toBeVisible()
  await waitSaved(page)
}
export async function confirmOperation(page: Page, title: string, confirm: string) {
  const dialog = page.getByRole('dialog', { name: title, exact: true })
  await dialog.getByRole('button', { name: confirm, exact: true }).click()
  await expect(dialog).toHaveCount(0, { timeout: 10_000 })
}
export async function cloneSession(source: Page, other: Page) {
  expect(source.context()).toBe(other.context())
  expect(new URL(source.url()).origin).toBe(testOrigin)
  const entries = await source.evaluate(() => Object.entries(sessionStorage).filter(([key]) => key.startsWith('sonoplastia:')))
  await home(other)
  await other.evaluate(({ entries, origin }) => {
    if (location.origin !== origin) throw new Error('Origem incorreta')
    for (const [key, value] of entries) sessionStorage.setItem(key, value)
  }, { entries, origin: testOrigin })
  await other.reload()
  await openEditor(other)
}
export async function emergency(page: Page) {
  const pending = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Exportar rascunho de emergência', exact: true }).click()
  const download = await pending
  expect(download.suggestedFilename()).toBe('cronossom-rascunho-emergencia.json')
  const path = await download.path()
  const data: unknown = JSON.parse(await readFile(path, 'utf8'))
  expect(data).toMatchObject({ format: 'cronossom-rascunho-emergencia', formatVersion: 1 })
  return data
}
export async function chooseModel(page: Page, name: 'Culto de sábado' | 'Culto de domingo') {
  await page.getByRole('button', { name: 'Editor visual', exact: true }).click()
  const model = card(page, name)
  await model.getByRole('button', { name: /Selecionar modelo|Modelo selecionado/ }).click()
  await expect(model.getByRole('button', { name: 'Modelo selecionado', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
  await waitSaved(page)
}
