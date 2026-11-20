import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { dateA, dateB, startText, setText, saveVersion } from './helpers/app.ts'
import { readDatabase } from './helpers/storage.ts'
import {
  activeSchedules, activeVersions, confirmDuplicate, createText, expectCopy,
  openDuplicate, openHistory, scheduleCard, scheduleCards,
  scheduleName, searchBox, selectAllVersions, selectVersion, typeFilter,
} from './helpers/history.ts'
import {
  cancelOperation, deletedScheduleCard, expectSelectionCount, expectUnrelatedPreserved,
  openOperation, purgeButton, refreshTrash,
} from './helpers/trash.ts'
import { visualViewports } from './helpers/visual.ts'
import { beginDynamic, targetPage, control, button, dynamicEvidence, type DynamicViewport } from './helpers/dynamic.ts'

const dateC = '2026-12-05'
const name = scheduleName(dateA)
const copyName = `${name} (Cópia)`
const originalText = 'E2E D2C primeira versão — conteúdo preservado'
const updatedText = 'E2E D2C segunda versão — conteúdo atualizado'
const otherText = 'E2E D2C cronograma independente'
const versionOption = (page: Page, n: number | 'latest') => page.getByRole('button', {
  name: n === 'latest' ? /^Versão mais recente\b/ : new RegExp(`^Versão ${n}\\b`),
})
const refreshSchedules = (page: Page) => button(page, 'Atualizar cronogramas')

async function seedTwoVersions(page: Page) {
  await startText(page, originalText)
  await saveVersion(page)
  await setText(page, updatedText)
  await saveVersion(page)
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(1)
  expect(state.versions).toHaveLength(2)
  expect(activeVersions(state, state.schedules[0].id)).toHaveLength(2)
  return state
}

async function historyScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'history', size)
  await beginDynamic(page)
  await seedTwoVersions(page)
  await createText(page, otherText, dateB)
  await createText(page, `${otherText} C`, dateC)
  const before = await readDatabase(page)
  expect(activeSchedules(before)).toHaveLength(3)
  expect(before.versions).toHaveLength(4)
  await targetPage(page, size, 'Meus cronogramas')
  await expect(scheduleCards(page)).toHaveCount(3)
  const originalCard = scheduleCard(page, name, 'Texto livre', 2)
  await expect(originalCard).toHaveCount(1)
  await e.capture('history-populated', [
    control('pesquisa', searchBox(page)),
    control('filtro de modelo', typeFilter(page)),
    control('atualizar cronogramas', refreshSchedules(page)),
    control('consultar cronograma', originalCard.getByRole('button', { name: 'Consultar cronograma e versões →', exact: true })),
    control('mover cronograma', originalCard.getByRole('button', { name: 'Excluir cronograma e versões', exact: true })),
  ], originalCard)

  await searchBox(page).fill('sem-correspondencia-d2c')
  await expect(scheduleCards(page)).toHaveCount(0)
  await expect(page.getByText(/Nenhum cronograma corresponde/)).toBeVisible()
  await e.capture('history-no-results', [
    control('pesquisa vazia', searchBox(page)),
    control('filtro sem resultados', typeFilter(page)),
    control('atualizar sem resultados', refreshSchedules(page)),
  ], searchBox(page))

  await searchBox(page).fill(name)
  await typeFilter(page).selectOption('free-text')
  await expect(scheduleCards(page)).toHaveCount(1)
  await expect(scheduleCard(page, name, 'Texto livre', 2)).toBeVisible()
  await typeFilter(page).selectOption('')
  await openHistory(page, scheduleCard(page, name))
  await selectVersion(page, 1)
  await expect(page.locator('pre.history-free-text')).toHaveText(originalText)
  const back = button(page, '← Voltar para Meus cronogramas')
  await e.capture('history-version-detail', [
    control('voltar aos cronogramas', back),
    control('atualizar versões', button(page, 'Atualizar versões')),
    control('versão recente', versionOption(page, 'latest')),
    control('versão anterior', versionOption(page, 1)),
    control('editar versão', button(page, 'Editar / restaurar esta versão em novo rascunho →')),
    control('duplicar cronograma', button(page, 'Duplicar cronograma…')),
  ], page.locator('pre.history-free-text'))
  await expect(versionOption(page, 1)).toHaveAttribute('aria-pressed', 'true')
  expect(await readDatabase(page)).toEqual(before)
  await e.finish()
}

async function duplicateScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'duplicate', size)
  await beginDynamic(page)
  const before = await seedTwoVersions(page)
  const original = before.schedules[0]
  await targetPage(page, size, 'Meus cronogramas')
  await openHistory(page, scheduleCard(page, name))
  await selectVersion(page, 1)
  const dialog = await openDuplicate(page)
  const selected = dialog.getByRole('radio', { name: /^Somente a versão selecionada/ })
  const all = dialog.getByRole('radio', { name: /^Todo o histórico ativo/ })
  const cancel = dialog.getByRole('button', { name: 'Cancelar', exact: true })
  const confirm = dialog.getByRole('button', { name: 'Confirmar duplicação', exact: true })
  await expect(selected).toBeChecked()
  await e.focus('duplicate-selected-review-focus')
  await e.capture('duplicate-selected-review', [
    control('selecionada', selected), control('historico completo', all),
    control('cancelar', cancel), control('confirmar', confirm),
  ], dialog)
  expect(await readDatabase(page)).toEqual(before)
  await confirmDuplicate(page, dialog, copyName)
  const afterSelected = await readDatabase(page)
  expectCopy(before, afterSelected, original, [activeVersions(before, original.id)[0]])
  const selectedCopy = scheduleCard(page, copyName, 'Texto livre', 1)
  await expect(selectedCopy).toHaveCount(1)
  await e.capture('duplicate-selected-saved', [
    control('pesquisa', searchBox(page)), control('filtro', typeFilter(page)),
    control('atualizar', refreshSchedules(page)),
    control('abrir copia', selectedCopy.getByRole('button', { name: 'Consultar cronograma e versões →', exact: true })),
  ], selectedCopy)

  await openHistory(page, scheduleCard(page, name))
  await selectVersion(page, 'latest')
  const fullDialog = await openDuplicate(page)
  await selectAllVersions(fullDialog)
  await expect(fullDialog.getByRole('radio', { name: /^Todo o histórico ativo/ })).toBeChecked()
  await confirmDuplicate(page, fullDialog, copyName)
  const afterAll = await readDatabase(page)
  expectCopy(afterSelected, afterAll, original, activeVersions(afterSelected, original.id))
  const fullCopy = scheduleCard(page, copyName, 'Texto livre', 2)
  await expect(fullCopy).toHaveCount(1)
  expect(afterAll.schedules).toHaveLength(3)
  expect(afterAll.versions).toHaveLength(5)
  await e.capture('duplicate-full-saved', [
    control('pesquisa', searchBox(page)), control('filtro', typeFilter(page)),
    control('atualizar', refreshSchedules(page)),
    control('abrir copia completa', fullCopy.getByRole('button', { name: 'Consultar cronograma e versões →', exact: true })),
  ], fullCopy)
  await e.finish()
}

async function trashScenario(page: Page, info: TestInfo, id: string, size: DynamicViewport) {
  const e = dynamicEvidence(page, info, id, 'trash', size)
  await beginDynamic(page)
  await seedTwoVersions(page)
  await createText(page, otherText, dateB)
  const before = await readDatabase(page)
  const target = before.schedules.find(item => item.name === name)
  if (!target) throw new Error('Cronograma original não encontrado')
  await targetPage(page, size, 'Meus cronogramas')
  const sourceCard = scheduleCard(page, name)
  const trigger = sourceCard.getByRole('button', { name: 'Excluir cronograma e versões', exact: true })
  const dialog = await openOperation(page, trigger, 'Mover cronograma para a lixeira?')
  const cancel = dialog.getByRole('button', { name: 'Cancelar', exact: true })
  const confirm = dialog.getByRole('button', { name: 'Mover para a lixeira', exact: true })
  await expect(cancel).toBeFocused()
  await e.focus('trash-cancel-focus')
  await e.capture('trash-move-review', [
    control('cancelar exclusão recuperável', cancel),
    control('confirmar exclusão recuperável', confirm),
  ], dialog)
  await cancelOperation(dialog)
  expect(await readDatabase(page)).toEqual(before)
  await openOperation(page, trigger, 'Mover cronograma para a lixeira?')
  await confirm.click()
  await expect(dialog).toHaveCount(0)
  const moved = await readDatabase(page)
  expect(moved.schedules.find(s => s.id === target.id)?.deletedAt).not.toBeNull()
  expect(activeSchedules(moved)).toHaveLength(1)
  expect(moved.versions).toEqual(before.versions)
  expectUnrelatedPreserved(before, moved, [], [], [target.id])
  await targetPage(page, size, 'Lixeira')
  await refreshTrash(page)
  const deleted = deletedScheduleCard(page, name)
  await expect(deleted).toHaveCount(1)
  await expect(deleted).toContainText('2 versões preservadas')
  await expectSelectionCount(page, 0, 0)
  await e.capture('trash-listed', [
    control('atualizar lixeira', button(page, 'Atualizar lixeira')),
    control('restaurar cronograma', deleted.getByRole('button', { name: 'Restaurar cronograma', exact: true })),
    control('excluir permanentemente não acionado', deleted.getByRole('button', { name: 'Excluir permanentemente', exact: true })),
    control('seleção manual', page.getByRole('radio', { name: 'Selecionar itens manualmente', exact: true })),
    control('seleção do cronograma', deleted.getByRole('checkbox', { name: 'Selecionar cronograma e todas as versões', exact: true })),
    control('purga desabilitada', purgeButton(page), true),
  ], deleted)

  const restoreDialog = await openOperation(page, deleted.getByRole('button', { name: 'Restaurar cronograma', exact: true }), 'Restaurar cronograma?')
  const restoreCancel = restoreDialog.getByRole('button', { name: 'Cancelar', exact: true })
  const restoreConfirm = restoreDialog.getByRole('button', { name: 'Restaurar cronograma', exact: true })
  await e.capture('trash-restore-review', [
    control('cancelar restauração', restoreCancel),
    control('confirmar restauração', restoreConfirm),
  ], restoreDialog)
  await restoreConfirm.click()
  await expect(restoreDialog).toHaveCount(0)
  await expect(deleted).toHaveCount(0)
  await expect(page.getByRole('status').filter({ hasText: `Cronograma "${name}" restaurado.` })).toBeVisible()
  const restored = await readDatabase(page)
  expect(restored.schedules.find(s => s.id === target.id)?.deletedAt).toBeNull()
  expect(activeSchedules(restored)).toHaveLength(2)
  expect(restored.versions).toEqual(before.versions)
  expectUnrelatedPreserved(moved, restored, [], [], [target.id])
  await e.finish()
}

const groups = [
  { name: 'Histórico, pesquisa e filtros', run: historyScenario },
  { name: 'Duplicação e versões', run: duplicateScenario },
  { name: 'Lixeira e restauração', run: trashScenario },
]
for (const [g, group] of groups.entries()) for (const [v, size] of visualViewports.entries()) {
  const id = `E2E-${String(79 + g * 3 + v).padStart(3, '0')}`
  test(`${id} — 027-D2C: ${group.name} ${size.width}x${size.height}`, async ({ page }, info) => {
    test.setTimeout(180_000)
    await group.run(page, info, id, size)
  })
}
