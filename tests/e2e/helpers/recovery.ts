import type { Locator, Page } from '@playwright/test'
import type { EditableDraftRecord } from '../../../src/backup/backupSchema.ts'
import { expect } from '../fixtures.ts'
import { dateField, navigate, waitSaved } from './app.ts'
import { activeDraft, activeDraftId, readDatabase, type DatabaseState } from './storage.ts'

export const recoveryTitle = 'Recuperar como novo rascunho?'
export const staleDraft = /O rascunho mudou ou não está mais disponível. Atualize a lista antes de recuperar./
export const recoveryRegion = (page: Page) => page.getByRole('region', { name: 'Recuperação de rascunhos', exact: true })
const cards = (page: Page) => recoveryRegion(page).locator('.draft-recovery-item')
export const preview = (page: Page) => page.locator('pre.whatsapp-preview')
export const modeButton = (page: Page, mode: 'visual' | 'free-text') => page.getByRole('button', { name: mode === 'visual' ? 'Editor visual' : 'Texto livre', exact: true })
export async function switchMode(page: Page, mode: 'visual' | 'free-text') {
  await modeButton(page,mode).click()
  await expect(modeButton(page,mode)).toHaveAttribute('aria-pressed','true')
  await expect.poll(async () => (await activeDraft(page))?.activeMode, { timeout: 10_000 }).toBe(mode)
  await waitSaved(page)
}
export async function currentDraft(page: Page): Promise<EditableDraftRecord> {
  await waitSaved(page)
  const draft = await activeDraft(page)
  if (!draft) throw new Error('Rascunho ativo ausente')
  return draft
}
export async function expectDraftsPreserved(before: DatabaseState, after: DatabaseState) {
  for (const original of before.drafts) expect(after.drafts.find(d => d.id === original.id)).toEqual(original)
}
export function expectHistoryPreserved(before: DatabaseState, after: DatabaseState) {
  expect(after.schedules).toEqual(before.schedules)
  expect(after.versions).toEqual(before.versions)
  expect(after.customTemplates).toEqual(before.customTemplates)
}
function dateLabel(date: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  return match ? `${match[3]}/${match[2]}/${match[1]}` : date || 'Data não informada'
}
function orderedOthers(state: DatabaseState, id: string) {
  return state.drafts.filter(d => d.id !== id).sort((a,b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
}
async function expectList(page: Page, records: EditableDraftRecord[]) {
  await expect(recoveryRegion(page).getByText('Carregando rascunhos…',{exact:true})).toHaveCount(0)
  await expect(cards(page)).toHaveCount(records.length)
  if (!records.length) await expect(recoveryRegion(page).getByText('Nenhum outro rascunho salvo encontrado.',{exact:true})).toBeVisible()
  for (let i=0;i<records.length;i++) {
    const d=records[i], card=cards(page).nth(i)
    const model=d.contents.visual?.templateSnapshot?.name ?? d.templateId ?? 'Texto livre'
    await expect(card.getByRole('heading',{level:3})).toHaveText(model)
    await expect(card.getByText(`${dateLabel(d.date)} · ${d.activeMode==='visual'?'Editor visual':'Texto livre'}`,{exact:true})).toBeVisible()
    // Compare the same locale formatting in the browser; timestamps can coincide visually.
    const timestamp=await page.evaluate(value=>new Date(value).toLocaleString('pt-BR',{dateStyle:'short',timeStyle:'short'}),d.updatedAt)
    await expect(card.getByText(`Atualizado em ${timestamp}`,{exact:true})).toBeVisible()
  }
}
export async function refreshRecovery(page: Page) {
  await waitSaved(page)
  const records=orderedOthers(await readDatabase(page),await activeDraftId(page))
  const refresh=recoveryRegion(page).getByRole('button',{name:'Atualizar rascunhos',exact:true})
  await expect(refresh).toBeEnabled(); await refresh.click(); await expect(refresh).toBeEnabled()
  await expectList(page,records)
  return records
}
export async function openRecovery(page: Page) {
  await waitSaved(page)
  const open=recoveryRegion(page).getByRole('button',{name:'Listar rascunhos',exact:true})
  if (await open.isVisible()) await open.click()
  return refreshRecovery(page)
}
export async function recoveryCard(page: Page, source: EditableDraftRecord) {
  const records=await openRecovery(page)
  const index=records.findIndex(d=>d.id===source.id)
  expect(index).toBeGreaterThanOrEqual(0)
  expect(records[index]).toEqual(source)
  // Index follows the verified UI order and metadata, not an arbitrary matching card.
  return cards(page).nth(index)
}
export async function openRecoveryReview(page: Page, source: EditableDraftRecord) {
  const card=await recoveryCard(page,source)
  const button=card.getByRole('button',{name:'Recuperar como novo rascunho',exact:true})
  await expect(button).toBeEnabled(); await button.click()
  const dialog=page.getByRole('dialog',{name:recoveryTitle,exact:true})
  await expect(dialog).toBeVisible()
  await expect(dialog.getByRole('button',{name:'Cancelar',exact:true})).toBeFocused()
  await expect(dialog).toContainText(dateLabel(source.date))
  return dialog
}
export async function expectRecoveredCopy(page: Page,before: DatabaseState,source: EditableDraftRecord,priorId: string) {
  await expect.poll(()=>activeDraftId(page),{timeout:10_000}).not.toBe(priorId)
  await expect.poll(async()=>{
    const d=await activeDraft(page)
    return d && {date:d.date,templateId:d.templateId,activeMode:d.activeMode,contents:d.contents}
  },{timeout:10_000}).toEqual({date:source.date,templateId:source.templateId,activeMode:source.activeMode,contents:source.contents})
  const copy=await currentDraft(page)
  const after=await readDatabase(page)
  expect(copy.id).not.toBe(source.id)
  expect(before.drafts.some(d=>d.id===copy.id)).toBe(false)
  expect(after.drafts).toHaveLength(before.drafts.length+1)
  expect(new Set(after.drafts.map(d=>d.id)).size).toBe(after.drafts.length)
  expect(after.drafts.find(d=>d.id===source.id)).toEqual(source)
  await expectDraftsPreserved(before,after)
  expectHistoryPreserved(before,after)
  await expect(modeButton(page,source.activeMode)).toHaveAttribute('aria-pressed','true')
  await expect(dateField(page)).toHaveValue(source.date)
  return copy
}
export async function confirmRecovery(page: Page,dialog: Locator,source: EditableDraftRecord) {
  const before=await readDatabase(page), priorId=await activeDraftId(page)
  await dialog.getByRole('button',{name:'Recuperar cópia',exact:true}).click()
  await expect(dialog).toHaveCount(0,{timeout:10_000})
  return expectRecoveredCopy(page,before,source,priorId)
}
export async function recover(page: Page,source: EditableDraftRecord) {
  return confirmRecovery(page,await openRecoveryReview(page,source),source)
}
export async function expectRecoveryBlocked(dialog: Locator) {
  await dialog.getByRole('button',{name:'Recuperar cópia',exact:true}).click()
  await expect(dialog.getByRole('alert')).toContainText(staleDraft,{timeout:10_000})
  await expect(dialog).toBeVisible()
}
export const modelSection = (page: Page, name: string) => page.locator('.managed-template-list > section').filter({has:page.getByRole('heading',{level:3,name,exact:true})})
export async function createCustomModel(page: Page, name: string, block: string) {
  await navigate(page,'Meus modelos')
  await page.getByRole('button',{name:'+ Novo modelo',exact:true}).click()
  await page.getByLabel('Nome',{exact:true}).fill(name)
  await page.getByLabel('Descrição',{exact:true}).fill('E2E definição fictícia')
  await page.getByRole('button',{name:'Adicionar bloco',exact:true}).click()
  await page.getByLabel('Título do bloco',{exact:true}).fill(block)
  await page.getByRole('button',{name:'Salvar modelo',exact:true}).click()
  await expect(page.getByRole('status').filter({hasText:'Modelo salvo neste dispositivo.'})).toBeVisible()
  await expect(modelSection(page,name)).toHaveCount(1)
}
export async function editCustomModel(page: Page, name: string, newName: string, block: string) {
  await navigate(page,'Meus modelos')
  await modelSection(page,name).getByRole('button',{name:'Editar',exact:true}).click()
  await page.getByLabel('Nome',{exact:true}).fill(newName)
  await page.getByLabel('Título do bloco',{exact:true}).fill(block)
  await page.getByRole('button',{name:'Salvar modelo',exact:true}).click()
  await expect(page.getByRole('status').filter({hasText:'Modelo salvo neste dispositivo.'})).toBeVisible()
  await expect(modelSection(page,newName)).toHaveCount(1)
}
export async function deleteCustomModel(page: Page,name: string) {
  await navigate(page,'Meus modelos')
  await modelSection(page,name).getByRole('button',{name:'Excluir',exact:true}).click()
  const group=page.getByRole('group',{name:'Confirmar exclusão',exact:true})
  await group.getByRole('button',{name:'Confirmar exclusão do modelo',exact:true}).click()
  await expect(page.getByRole('status').filter({hasText:'Modelo excluído. Cronogramas e rascunhos existentes foram preservados.'})).toBeVisible()
  await expect(modelSection(page,name)).toHaveCount(0)
}
export async function expectLiteralContent(locator: Locator,text: string) {
  await expect.poll(()=>locator.textContent()).toBe(text)
}
