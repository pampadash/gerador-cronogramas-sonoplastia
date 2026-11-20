import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { dateA, dateB, dateField, saveVersion, setText, startText, textField } from './helpers/app.ts'
import { activeDraftId, readDatabase } from './helpers/storage.ts'
import { activeSchedules, activeVersions, createText, newIndependent, scheduleName } from './helpers/history.ts'
import {
  cancelOperation, confirmPurge, deletedScheduleCard, deletedVersionRow,
  expectSelectionCount, expectUnrelatedPreserved, moveScheduleToTrash,
  moveVersionToTrash, openPurgeReview, purgeButton, refreshTrash, selectPurgeMode,
} from './helpers/trash.ts'
import {
  confirmRecovery, currentDraft, expectHistoryPreserved, openRecovery,
  openRecoveryReview, recoveryCard, recoveryRegion,
} from './helpers/recovery.ts'
import { visualViewports } from './helpers/visual.ts'
import { beginDynamic, button, control, dynamicEvidence, targetPage, type DynamicViewport } from './helpers/dynamic.ts'

const name = scheduleName(dateA)
const otherName = scheduleName(dateB)
const selectedGroup = (page: Page) => page.getByRole('group', { name: 'O que deseja excluir definitivamente?', exact: true })

async function seedCritical(page: Page) {
  await startText(page, 'E2E D2D — primeira versão fictícia')
  await saveVersion(page)
  await setText(page, 'E2E D2D — segunda versão fictícia')
  await saveVersion(page)
  await createText(page, 'E2E D2D — independente preservado', dateB)
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(2)
  expect(state.versions).toHaveLength(3)
  return state
}

async function purgeScheduleScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'purge-schedule', size)
  await beginDynamic(page)
  const original = await seedCritical(page)
  const source = original.schedules.find(s => s.name === name)
  if (!source) throw new Error('Cronograma a excluir não encontrado')
  await moveScheduleToTrash(page, name)
  const moved = await readDatabase(page)
  expect(moved.schedules.find(s => s.id === source.id)?.deletedAt).not.toBeNull()
  expect(moved.versions).toEqual(original.versions)
  await targetPage(page, size, 'Lixeira')
  await refreshTrash(page)
  await selectPurgeMode(page, 'schedules')
  await expectSelectionCount(page, 1, 2)
  const deleted = deletedScheduleCard(page, name)
  await expect(deleted).toContainText('2 versões preservadas')
  await e.capture('purge-schedule-selection', [
    control('modo cronogramas', page.getByRole('radio', { name: 'Todos os cronogramas excluídos', exact: true })),
    control('atualizar lixeira', button(page, 'Atualizar lixeira')),
    control('restaurar ainda disponível', deleted.getByRole('button', { name: 'Restaurar cronograma', exact: true })),
    control('exclusão coletiva', purgeButton(page)),
  ], deleted)

  const dialog = await openPurgeReview(page, 1, 2, 0)
  await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.', { exact: true })).toBeVisible()
  await e.focus('purge-schedule-confirmation-focus')
  await e.capture('purge-schedule-review', [
    control('cancelar', dialog.getByRole('button', { name: 'Cancelar', exact: true })),
    control('excluir definitivamente', dialog.getByRole('button', { name: 'Excluir definitivamente', exact: true })),
  ], dialog)
  await cancelOperation(dialog)
  expect(await readDatabase(page)).toEqual(moved)
  await openPurgeReview(page, 1, 2, 0)
  await confirmPurge(page, 1, 2)
  const after = await readDatabase(page)
  expectUnrelatedPreserved(moved, after, [source.id], original.versions.filter(v => v.scheduleId === source.id).map(v => v.id))
  expect(activeSchedules(after)).toHaveLength(1)
  await expect(deleted).toHaveCount(0)
  await expect(page.getByText('Nenhum cronograma excluído', { exact: true })).toBeVisible()
  await expectSelectionCount(page, 0, 0)
  await e.capture('purge-schedule-result', [
    control('atualizar lixeira', button(page, 'Atualizar lixeira')),
    control('modo seleção manual', page.getByRole('radio', { name: 'Selecionar itens manualmente', exact: true })),
    control('purga sem alvos', purgeButton(page), true),
  ], selectedGroup(page))
  await e.finish()
}

async function mixedPurgeScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'purge-mixed', size)
  await beginDynamic(page)
  const original = await seedCritical(page)
  const source = original.schedules.find(s => s.name === name)
  const second = original.schedules.find(s => s.name === otherName)
  if (!source || !second) throw new Error('Cronogramas de controle ausentes')
  const first = activeVersions(original, source.id)[0]
  await moveVersionToTrash(page, name, 1)
  await moveScheduleToTrash(page, otherName)
  const before = await readDatabase(page)
  expect(before.versions.find(v => v.id === first.id)?.deletedAt).not.toBeNull()
  expect(activeVersions(before, source.id)).toHaveLength(1)
  await targetPage(page, size, 'Lixeira')
  await refreshTrash(page)
  const deleted = deletedScheduleCard(page, otherName)
  const row = await deletedVersionRow(page, first)
  const scheduleCheck = deleted.getByRole('checkbox', { name: 'Selecionar cronograma e todas as versões', exact: true })
  const versionCheck = row.getByRole('checkbox', { name: 'Selecionar versão', exact: true })
  await scheduleCheck.check()
  await versionCheck.check()
  await expectSelectionCount(page, 1, 2)
  await e.capture('purge-mixed-selection', [
    control('cronograma selecionado', scheduleCheck),
    control('versão selecionada', versionCheck),
    control('purga seletiva', purgeButton(page)),
    control('modo manual', page.getByRole('radio', { name: 'Selecionar itens manualmente', exact: true })),
  ], selectedGroup(page))
  const dialog = await openPurgeReview(page, 1, 2, 1)
  await expect(dialog.getByRole('button', { name: 'Cancelar', exact: true })).toBeFocused()
  await e.focus('purge-mixed-confirmation-focus')
  await e.capture('purge-mixed-review', [
    control('cancelar purga seletiva', dialog.getByRole('button', { name: 'Cancelar', exact: true })),
    control('confirmar purga seletiva', dialog.getByRole('button', { name: 'Excluir definitivamente', exact: true })),
  ], dialog)
  await cancelOperation(dialog)
  expect(await readDatabase(page)).toEqual(before)
  await openPurgeReview(page, 1, 2, 1)
  await confirmPurge(page, 1, 2)
  const after = await readDatabase(page)
  expectUnrelatedPreserved(before, after, [second.id], [first.id, ...before.versions.filter(v => v.scheduleId === second.id).map(v => v.id)], [source.id])
  expect(activeVersions(after, source.id)).toHaveLength(1)
  expect(activeSchedules(after)).toHaveLength(1)
  await expect(deleted).toHaveCount(0)
  await expectSelectionCount(page, 0, 0)
  await e.capture('purge-mixed-result', [
    control('atualizar lixeira', button(page, 'Atualizar lixeira')),
    control('modo manual restaurado', page.getByRole('radio', { name: 'Selecionar itens manualmente', exact: true })),
    control('purga desabilitada', purgeButton(page), true),
  ], selectedGroup(page))
  await e.finish()
}

async function recoveryScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'recovery', size)
  await beginDynamic(page)
  await startText(page, 'E2E D2D — rascunho original com Unicode ✦')
  const source = await currentDraft(page)
  await newIndependent(page)
  await setText(page, 'E2E D2D — rascunho corrente de controle', dateB)
  const before = await readDatabase(page)
  expect(before.schedules).toHaveLength(0)
  expect(before.versions).toHaveLength(0)
  expect(before.drafts).toHaveLength(2)
  await targetPage(page, size, 'Criar cronograma')
  const records = await openRecovery(page)
  expect(records.some(d => d.id === source.id)).toBe(true)
  const card = await recoveryCard(page, source)
  await e.capture('recovery-list', [
    control('atualizar rascunhos', recoveryRegion(page).getByRole('button', { name: 'Atualizar rascunhos', exact: true })),
    control('recuperar cópia', card.getByRole('button', { name: 'Recuperar como novo rascunho', exact: true })),
    control('salvar versão original', button(page, 'Salvar nova versão')),
  ], card)

  const dialog = await openRecoveryReview(page, source)
  const cancel = dialog.getByRole('button', { name: 'Cancelar', exact: true })
  const confirm = dialog.getByRole('button', { name: 'Recuperar cópia', exact: true })
  await expect(cancel).toBeFocused()
  await e.focus('recovery-review-focus')
  await e.capture('recovery-review', [
    control('cancelar recuperação', cancel),
    control('confirmar cópia de rascunho', confirm),
  ], dialog)
  await cancelOperation(dialog)
  expect(await readDatabase(page)).toEqual(before)
  const priorId = await activeDraftId(page)
  const second = await openRecoveryReview(page, source)
  const copy = await confirmRecovery(page, second, source)
  expect(copy.id).not.toBe(source.id)
  expect(copy.id).not.toBe(priorId)
  await expect(textField(page)).toHaveValue(source.contents.freeText?.text ?? '')
  await expect(dateField(page)).toHaveValue(source.date)
  const after = await readDatabase(page)
  expectHistoryPreserved(before, after)
  expect(after.drafts).toHaveLength(3)
  expect(after.drafts.find(d => d.id === source.id)).toEqual(source)
  await e.capture('recovery-copy', [
    control('editor recuperado', textField(page)),
    control('data recuperada', dateField(page)),
    control('salvar nova versão', button(page, 'Salvar nova versão')),
    control('novo cronograma independente', button(page, 'Novo cronograma independente')),
  ], textField(page))
  await e.finish()
}

const groups = [
  { name: 'Exclusão definitiva de cronograma', run: purgeScheduleScenario },
  { name: 'Purga seletiva mista e preservação', run: mixedPurgeScenario },
  { name: 'Recuperação de rascunho independente', run: recoveryScenario },
]
for (const [g, group] of groups.entries()) for (const [v, size] of visualViewports.entries()) {
  const id = `E2E-${String(88 + g * 3 + v).padStart(3, '0')}`
  test(`${id} — 027-D2D: ${group.name} ${size.width}x${size.height}`, async ({ page }, info) => {
    test.setTimeout(180_000)
    await group.run(page, info, id, size)
  })
}
