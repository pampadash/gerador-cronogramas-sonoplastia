import type { Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { abortDraftWrites, activeDraft, activeDraftId, readDatabase, restoreDraftWrites } from './helpers/storage.ts'
import { blockedVersion, card, chooseModel, cloneSession, confirmOperation, dateA, dateB, dateField, editSelected, emergency, failedMessage, history, home, navigate, openEditor, saveVersion, setText, startText, textField, waitSaved, waitText } from './helpers/app.ts'

const initial = 'E2E 027-C1 — texto inicial'
const winner = 'E2E 027-C1 — gravação vencedora'
const loser = 'E2E 027-C1 — edição obsoleta'
const scheduleName = `Cronograma ${dateA}`
const conflict = /Outro editor alterou ou removeu este rascunho/
const unavailable = /origem não está mais ativo/

async function createConflict(page: Page, other: Page) {
  await startText(page, initial)
  const id = await activeDraftId(page)
  const before = await activeDraft(page)
  expect(before?.contents.freeText?.text).toBe(initial)
  await cloneSession(page, other)
  expect(await activeDraftId(other)).toBe(id)
  expect(await activeDraft(other)).toEqual(before)
  await expect(textField(other)).toHaveValue(initial)
  // Order the actual commits; do not rely on which tab wins a race.
  await page.bringToFront()
  await setText(page, winner)
  const committed = await activeDraft(page)
  expect(committed?.updatedAt).not.toBe(before?.updatedAt)
  await other.bringToFront()
  await textField(other).fill(loser)
  await expect(other.getByText(failedMessage, { exact: true })).toBeVisible({ timeout: 10_000 })
  await expect(other.getByRole('status').filter({ hasText: conflict })).toBeVisible()
  expect(await activeDraft(other)).toEqual(committed)
  await expect(textField(other)).toHaveValue(loser)
  return committed
}

async function createHistoricalEditor(page: Page) {
  await startText(page, initial)
  await saveVersion(page)
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(1)
  expect(state.versions).toHaveLength(1)
  await history(page)
  await editSelected(page)
  await expect(textField(page)).toHaveValue(initial)
  return state
}

test('E2E-004 — MAN-18-A: três versões independentes', async ({ page }) => {
  test.setTimeout(60_000)
  await startText(page, initial)
  await saveVersion(page)
  const first = (await readDatabase(page)).versions[0]
  expect(first.content).toEqual({ mode: 'free-text', text: initial })
  await setText(page, 'E2E segunda versão')
  await saveVersion(page)
  const before = await readDatabase(page)
  expect(before.schedules).toHaveLength(1)
  expect(before.versions).toHaveLength(2)
  expect(before.versions.find(v => v.id === first.id)).toEqual(first)
  await history(page)
  await page.getByRole('button', { name: /^Versão 1\b/ }).click()
  await editSelected(page)
  await expect(textField(page)).toHaveValue(initial)
  await setText(page, 'E2E terceira derivada da primeira')
  await saveVersion(page)
  const after = await readDatabase(page)
  expect(after.schedules).toHaveLength(1)
  expect(after.versions).toHaveLength(3)
  expect(new Set(after.versions.map(v => v.id)).size).toBe(3)
  for (const version of before.versions) expect(after.versions.find(v => v.id === version.id)).toEqual(version)
  expect(after.versions.find(v => !before.versions.some(old => old.id === v.id))?.content).toEqual({ mode: 'free-text', text: 'E2E terceira derivada da primeira' })
  expect(after.versions.every(v => v.scheduleId === before.schedules[0].id)).toBe(true)
})

test('E2E-005 — MAN-18-B: gravação obsoleta em outra aba', async ({ page, context }) => {
  test.setTimeout(60_000)
  const other = await context.newPage()
  try {
    const committed = await createConflict(page, other)
    await blockedVersion(other, conflict)
    await expect(textField(other)).toHaveValue(loser)
    expect(await activeDraft(other)).toEqual(committed)
    const state = await readDatabase(other)
    expect(state.versions).toHaveLength(0)
    expect(state.schedules).toHaveLength(0)
  } finally { await other.close() }
})

test('E2E-006 — MAN-18-C: exportação do conflito e recarga', async ({ page, context }) => {
  test.setTimeout(60_000)
  const other = await context.newPage()
  try {
    const committed = await createConflict(page, other)
    expect(await emergency(other)).toMatchObject({ date: dateA, activeMode: 'free-text', freeText: loser, preview: loser, templateId: null })
    await other.reload()
    await openEditor(other)
    await expect(textField(other)).toHaveValue(winner)
    expect(await activeDraft(other)).toEqual(committed)
    expect((await readDatabase(other)).versions).toHaveLength(0)
  } finally { await other.close() }
})

test('E2E-007 — MAN-18-D: origem excluída e restaurada em outra aba', async ({ page, context }) => {
  test.setTimeout(60_000)
  const before = await createHistoricalEditor(page)
  const original = before.versions[0]
  const other = await context.newPage()
  try {
    await home(other)
    await history(other)
    await other.getByRole('button', { name: 'Mover versão para a Lixeira', exact: true }).click()
    await confirmOperation(other, 'Mover versão para a lixeira?', 'Mover versão')
    expect((await readDatabase(other)).versions[0].deletedAt).not.toBeNull()
    await page.bringToFront()
    await setText(page, 'E2E alteração com origem excluída')
    await blockedVersion(page, unavailable)
    expect((await readDatabase(page)).versions).toHaveLength(1)
    await expect(textField(page)).toHaveValue('E2E alteração com origem excluída')
    await navigate(other, 'Lixeira')
    await card(other, scheduleName).getByRole('button', { name: 'Restaurar versão', exact: true }).click()
    await confirmOperation(other, 'Restaurar versão?', 'Restaurar versão')
    expect((await readDatabase(other)).versions[0]).toEqual(original)
    await page.bringToFront()
    await saveVersion(page)
    const after = await readDatabase(page)
    expect(after.schedules).toHaveLength(1)
    expect(after.versions).toHaveLength(2)
    expect(after.versions.find(v => v.id === original.id)).toEqual(original)
    expect(after.versions.find(v => v.id !== original.id)?.content).toEqual({ mode: 'free-text', text: 'E2E alteração com origem excluída' })
  } finally { await other.close() }
})

test('E2E-008 — MAN-18-E: origem purgada não é recriada', async ({ page, context }) => {
  test.setTimeout(60_000)
  const before = await createHistoricalEditor(page)
  const historicalDraftId = await activeDraftId(page)
  const other = await context.newPage()
  try {
    await home(other)
    await navigate(other, 'Meus cronogramas')
    await card(other, scheduleName).getByRole('button', { name: 'Excluir cronograma e versões', exact: true }).click()
    await confirmOperation(other, 'Mover cronograma para a lixeira?', 'Mover para a lixeira')
    await navigate(other, 'Lixeira')
    await card(other, scheduleName).getByRole('button', { name: 'Excluir permanentemente', exact: true }).click()
    await confirmOperation(other, 'Excluir cronograma permanentemente?', 'Excluir permanentemente')
    const purged = await readDatabase(other)
    expect(purged.schedules).toHaveLength(0)
    expect(purged.versions).toHaveLength(0)
    expect(purged.drafts.some(d => d.id === before.drafts[0].id)).toBe(true)
    expect(purged.drafts.some(d => d.id === historicalDraftId)).toBe(true)
    await page.bringToFront()
    await setText(page, 'E2E texto preservado após purga', dateB)
    await blockedVersion(page, unavailable)
    expect(await emergency(page)).toMatchObject({ date: dateB, freeText: 'E2E texto preservado após purga' })
    const after = await readDatabase(page)
    expect(after.schedules).toHaveLength(0)
    expect(after.versions).toHaveLength(0)
    expect((await activeDraft(page))?.contents.freeText?.text).toBe('E2E texto preservado após purga')
  } finally { await other.close() }
})

test('E2E-009 — MAN-18-F: falha transacional e recuperação da escrita', async ({ page }) => {
  test.setTimeout(60_000)
  await startText(page, initial)
  await chooseModel(page, 'Culto de sábado')
  await page.getByLabel('Regência', { exact: true }).fill('Equipe E2E inicial')
  await page.getByRole('button', { name: 'Texto livre', exact: true }).click()
  await waitText(page, initial)
  await expect.poll(async () => {
    const draft = await activeDraft(page)
    return { mode: draft?.activeMode, conductor: draft?.contents.visual?.values.conductor }
  }).toEqual({ mode: 'free-text', conductor: { value: 'Equipe E2E inicial' } })
  await waitSaved(page)
  const id = await activeDraftId(page)
  const before = await activeDraft(page)
  expect(before?.contents.visual?.values.conductor).toEqual({ value: 'Equipe E2E inicial' })
  await abortDraftWrites(page, id)
  let cleanupFailed = false
  let cleanupError: unknown
  let hits = 0
  try {
    await textField(page).fill('E2E texto não persistido')
    await expect(page.getByText(failedMessage, { exact: true })).toBeVisible({ timeout: 10_000 })
    expect(await activeDraft(page)).toEqual(before)
    await expect(textField(page)).toHaveValue('E2E texto não persistido')
    expect(await emergency(page)).toMatchObject({ date: dateA, activeMode: 'free-text', templateId: 'saturday', freeText: 'E2E texto não persistido', values: { conductor: { value: 'Equipe E2E inicial' } }, templateSnapshot: { id: 'saturday' } })
    expect((await readDatabase(page)).versions).toHaveLength(0)
  } finally {
    // On a failing test, do not replace its original assertion/timeout with a cleanup error.
    if (!page.isClosed()) {
      try { hits = await restoreDraftWrites(page) }
      catch (error) {
        cleanupFailed = true
        cleanupError = error
        console.warn('Falha ao restaurar instrumentação:', error)
      }
    }
  }
  // A primary failure propagates through finally; only throw cleanup errors on the normal path.
  if (cleanupFailed) throw cleanupError
  // The normal path still requires proof of interception and successful cleanup.
  expect(hits).toBeGreaterThan(0)
  await setText(page, 'E2E nova tentativa após falha')
  expect((await activeDraft(page))?.contents.visual).toEqual(before?.contents.visual)
  await saveVersion(page)
  expect((await readDatabase(page)).versions.map(v => v.content)).toEqual([{ mode: 'free-text', text: 'E2E nova tentativa após falha' }])
})

test('E2E-010 — MAN-18-G: autosave, mudança de aba e recarga', async ({ page, context }) => {
  test.setTimeout(60_000)
  await startText(page, initial)
  const other = await context.newPage()
  try {
    await home(other)
    await page.bringToFront()
    await textField(page).fill('E2E conteúdo ao trocar de aba')
    await other.bringToFront()
    // Headless may not dispatch real visibility events; verify durable outcome, not the trigger.
    await waitText(page, 'E2E conteúdo ao trocar de aba')
    const persisted = await activeDraft(page)
    await page.reload()
    await openEditor(page)
    await expect(textField(page)).toHaveValue('E2E conteúdo ao trocar de aba')
    expect(await activeDraft(page)).toEqual(persisted)
    const state = await readDatabase(page)
    expect(state.schedules).toHaveLength(0)
    expect(state.versions).toHaveLength(0)
  } finally { await other.close() }
})

test('E2E-011 — MAN-18-H: modos, conversão, data e snapshots', async ({ page }) => {
  test.setTimeout(90_000)
  await startText(page, initial)
  await chooseModel(page, 'Culto de sábado')
  await page.getByLabel('Regência', { exact: true }).fill('Equipe E2E A')
  await page.getByRole('button', { name: '+ Adicionar trecho literal', exact: true }).click()
  await page.getByRole('textbox', { name: 'Trecho 1', exact: true }).fill('★ E2E trecho literal')
  await expect.poll(async () => (await activeDraft(page))?.contents.visual?.freeTextBlocks).toEqual(['★ E2E trecho literal'])
  await waitSaved(page)
  const visualBefore = (await activeDraft(page))?.contents.visual
  await chooseModel(page, 'Culto de domingo')
  await chooseModel(page, 'Culto de sábado')
  await expect(page.getByLabel('Regência', { exact: true })).toHaveValue('Equipe E2E A')
  await expect(page.getByRole('textbox', { name: 'Trecho 1', exact: true })).toHaveValue('★ E2E trecho literal')
  expect((await activeDraft(page))?.contents.visual).toEqual(visualBefore)
  await page.getByRole('button', { name: 'Texto livre', exact: true }).click()
  await expect(textField(page)).toHaveValue(initial)
  const source = '★ E2E observação literal\nRegência: Equipe E2E B'
  await setText(page, source)
  await page.getByRole('button', { name: /^Revisar conversão para / }).click()
  const dialog = page.getByRole('dialog', { name: 'Revisar conversão' })
  await expect(dialog.getByRole('button', { name: 'Salvar original e aplicar conversão' })).toBeDisabled()
  const conflict = dialog.getByRole('group', { name: 'Regência', exact: true })
  const choice = conflict.getByRole('combobox', { name: 'Escolha explicitamente', exact: true })
  await expect(choice).toHaveCount(1)
  await choice.selectOption('converted')
  await expect(choice).toHaveValue('converted')
  await dialog.getByRole('button', { name: 'Salvar original e aplicar conversão' }).click()
  await expect(dialog).toHaveCount(0, { timeout: 10_000 })
  await expect(page.getByLabel('Regência', { exact: true })).toHaveValue('Equipe E2E B')
  await expect.poll(async () => (await activeDraft(page))?.activeMode).toBe('visual')
  await waitSaved(page)
  const converted = await readDatabase(page)
  expect(converted.versions).toHaveLength(1)
  expect(converted.versions[0].content).toEqual({ mode: 'free-text', text: source })
  const draft = await activeDraft(page)
  expect(draft?.contents.freeText?.text).toBe(source)
  expect(draft?.contents.visual?.templateSnapshot).toEqual(visualBefore?.templateSnapshot)
  expect(draft?.contents.visual?.freeTextBlocks?.join('')).toContain('★ E2E observação literal')
  expect(draft?.contents.visual?.freeTextBlocks).toContain('★ E2E trecho literal')
  await saveVersion(page)
  const saved = await readDatabase(page)
  expect(saved.schedules).toHaveLength(1)
  expect(saved.versions).toHaveLength(2)
  expect(saved.versions.find(v => v.id === converted.versions[0].id)).toEqual(converted.versions[0])
  const visual = saved.versions.find(v => v.content.mode === 'visual')
  expect(visual?.content).toEqual(draft?.contents.visual)
  await saveVersion(page, true)
  expect((await readDatabase(page)).versions).toEqual(saved.versions)
  await dateField(page).fill(dateB)
  await expect.poll(async () => (await activeDraft(page))?.date).toBe(dateB)
  await waitSaved(page)
  await saveVersion(page)
  const final = await readDatabase(page)
  expect(final.schedules).toHaveLength(2)
  expect(final.versions).toHaveLength(3)
  for (const version of saved.versions) expect(final.versions.find(v => v.id === version.id)).toEqual(version)
  const newVersion = final.versions.find(v => !saved.versions.some(old => old.id === v.id))
  expect(newVersion?.date).toBe(dateB)
  expect(newVersion?.scheduleId).not.toBe(visual?.scheduleId)
  expect(newVersion?.content).toEqual(visual?.content)
})
