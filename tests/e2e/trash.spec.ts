import type { Page } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { startText, setText, saveVersion, blockedVersion, dateA, dateB, editSelected, home, textField, emergency, confirmOperation, navigate } from './helpers/app.ts'
import { activeDraftId, readDatabase } from './helpers/storage.ts'
import { createText, newIndependent, scheduleName, scheduleCard, openScheduleList, openHistory, activeSchedules, activeVersions, typeFilter } from './helpers/history.ts'
import { openTrash, refreshTrash, deletedScheduleCard, deletedVersionCard, deletedVersionRow, moveScheduleToTrash, moveVersionToTrash, restoreSchedule, restoreVersion, selectPurgeMode, expectSelectionCount, openPurgeReview, confirmPurge, expectOperationBlocked, openOperation, cancelOperation, cancelButton, expectUnrelatedPreserved, expectHomeActivity, expectDialogGeometry, staleTrash, scheduleLimit, versionLimit, modes, navigateResponsive } from './helpers/trash.ts'

const name = scheduleName(dateA)
const nameB = scheduleName(dateB)
const dateC = '2026-12-05'
const nameC = scheduleName(dateC)
const dateD = '2026-12-12'
const nameD = scheduleName(dateD)
const unavailable = /origem não está mais ativo/
const versionDeleteTitle = 'Excluir versão permanentemente?'
const scheduleDeleteTitle = 'Excluir cronograma permanentemente?'
async function historyOf(page: Page, count: number) {
  await startText(page, 'E2E C3 versão 1')
  await saveVersion(page)
  for (let i = 2; i <= count; i++) { await setText(page, `E2E C3 versão ${i}`); await saveVersion(page) }
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(1)
  expect(state.versions).toHaveLength(count)
  return state
}
async function removeIndividual(page: Page, version: Awaited<ReturnType<typeof readDatabase>>['versions'][number]) {
  const row = await deletedVersionRow(page, version)
  const dialog = await openOperation(page, row.getByRole('button', { name: versionDeleteTitle.slice(0,-1), exact: true }), versionDeleteTitle)
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.', { exact: true })).toBeVisible()
  await confirmOperation(page, versionDeleteTitle, 'Excluir definitivamente')
  await expect(page.getByRole('status').filter({ hasText: '0 cronograma(s) e 1 versão(ões) excluídos permanentemente.' })).toBeVisible()
}
async function mixedData(page: Page) {
  await historyOf(page, 3)
  await createText(page, 'E2E C3 B1', dateB)
  await setText(page, 'E2E C3 B2', dateB); await saveVersion(page)
  await createText(page, 'E2E C3 C1', dateC)
  for (let i = 2; i <= 4; i++) { await setText(page, `E2E C3 C${i}`, dateC); await saveVersion(page) }
  await createText(page, 'E2E C3 controle D', dateD)
  await moveVersionToTrash(page, name, 1)
  await moveScheduleToTrash(page, name)
  await moveScheduleToTrash(page, nameB)
  for (let i = 0; i < 3; i++) await moveVersionToTrash(page, nameC, 1)
  await openTrash(page)
  const state = await readDatabase(page)
  const a = state.schedules.find(s => s.name === name)!
  const b = state.schedules.find(s => s.name === nameB)!
  const c = state.schedules.find(s => s.name === nameC)!
  const av = state.versions.filter(v => v.scheduleId === a.id)
  const bv = state.versions.filter(v => v.scheduleId === b.id)
  const cv = state.versions.filter(v => v.scheduleId === c.id && v.deletedAt != null).sort((x,y) => x.createdAt.localeCompare(y.createdAt))
  expect([av.length,bv.length,cv.length]).toEqual([3,2,3])
  expect(activeSchedules(state)).toHaveLength(2)
  return { state,a,b,c,av,bv,cv }
}
async function checkManual(page: Page, schedule: string, versions: Awaited<ReturnType<typeof readDatabase>>['versions']) {
  await deletedScheduleCard(page, schedule).getByRole('checkbox', { name: 'Selecionar cronograma e todas as versões', exact: true }).check()
  for (const v of versions) await (await deletedVersionRow(page,v)).getByRole('checkbox', { name: 'Selecionar versão', exact: true }).check()
}

test('E2E-021 — MAN-20-A: exclusão recuperável, cancelamento e restauração', async ({ page }) => {
  test.setTimeout(90_000)
  const before = await historyOf(page,2)
  const parent = before.schedules[0]
  await openScheduleList(page,1)
  const trigger = scheduleCard(page,name).getByRole('button',{name:'Excluir cronograma e versões',exact:true})
  const dialog = await openOperation(page,trigger,'Mover cronograma para a lixeira?')
  await cancelOperation(dialog)
  expect(await readDatabase(page)).toEqual(before)
  await moveScheduleToTrash(page,name)
  const moved = await readDatabase(page)
  expect(moved.schedules[0].deletedAt).not.toBeNull()
  expectUnrelatedPreserved(before,moved,[],[],[parent.id])
  await openTrash(page)
  await expect(deletedScheduleCard(page,name)).toContainText('2 versões preservadas')
  await restoreSchedule(page,name)
  const restored = await readDatabase(page)
  expect(restored.schedules[0].deletedAt).toBeNull()
  expectUnrelatedPreserved(moved,restored,[],[],[parent.id])
  await openScheduleList(page,1)
  await openHistory(page,scheduleCard(page,name))
  await expect(page.locator('.history-version-list').getByRole('button')).toHaveCount(2)
})

test('E2E-022 — MAN-20-B: versões individuais e restauração do pai', async ({ page }) => {
  test.setTimeout(120_000)
  const before = await historyOf(page,3)
  const p = before.schedules[0], middle = activeVersions(before,p.id)[1]
  await moveVersionToTrash(page,name,2)
  const removed = await readDatabase(page)
  expect(removed.versions.find(v=>v.id===middle.id)?.deletedAt).not.toBeNull()
  expectUnrelatedPreserved(before,removed,[],[],[p.id],[middle.id])
  expect(activeVersions(removed,p.id)).toHaveLength(2)
  await moveScheduleToTrash(page,name)
  await openTrash(page)
  await expect(deletedVersionCard(page,name)).toHaveCount(0)
  await expect(deletedScheduleCard(page,name)).toContainText('Excluída individualmente')
  await restoreSchedule(page,name)
  const parentRestored = await readDatabase(page)
  expect(parentRestored.versions).toEqual(removed.versions)
  await restoreVersion(page,middle)
  const final = await readDatabase(page)
  expect(final.versions).toEqual(before.versions)
  expectUnrelatedPreserved(parentRestored,final,[],[],[p.id],[middle.id])
  await openScheduleList(page,1)
  await expect(scheduleCard(page,name,'Texto livre',3)).toHaveCount(1)
})

test('E2E-023 — MAN-20-C: exclusão definitiva de um cronograma', async ({ page }) => {
  test.setTimeout(120_000)
  await historyOf(page,2)
  await createText(page,'E2E B',dateB); await createText(page,'E2E C',dateC)
  await moveScheduleToTrash(page,name); await moveScheduleToTrash(page,nameB)
  await openTrash(page)
  const before = await readDatabase(page), target = before.schedules.find(s=>s.name===name)!
  const trigger = deletedScheduleCard(page,name).getByRole('button',{name:'Excluir permanentemente',exact:true})
  const dialog = await openOperation(page,trigger,scheduleDeleteTitle)
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.',{exact:true})).toBeVisible()
  await expect(dialog).toContainText('2 versão(ões)')
  await cancelOperation(dialog); expect(await readDatabase(page)).toEqual(before)
  await openOperation(page,trigger,scheduleDeleteTitle)
  await confirmOperation(page,scheduleDeleteTitle,'Excluir permanentemente')
  expectUnrelatedPreserved(before,await readDatabase(page),[target.id],before.versions.filter(v=>v.scheduleId===target.id).map(v=>v.id))
  await expect(deletedScheduleCard(page,nameB)).toHaveCount(1)
  await restoreSchedule(page,nameB)
  await openScheduleList(page,2)
  await expect(scheduleCard(page,nameC)).toHaveCount(1)
})

test('E2E-024 — MAN-20-D: esvaziar somente cronogramas completos', async ({ page }) => {
  test.setTimeout(120_000)
  const {state,a,b,av,bv,cv} = await mixedData(page)
  await selectPurgeMode(page,'schedules')
  await openPurgeReview(page,2,5,0)
  await confirmPurge(page,2,5)
  expectUnrelatedPreserved(state,await readDatabase(page),[a.id,b.id],[...av,...bv].map(v=>v.id))
  await expect(deletedVersionCard(page,nameC).locator('.history-version-option')).toHaveCount(cv.length)
  await expect(page.getByText('Nenhum cronograma excluído',{exact:true})).toBeVisible()
})

test('E2E-025 — MAN-20-E: confirmação coletiva obsoleta', async ({ page, context }) => {
  test.setTimeout(120_000)
  await historyOf(page,1); await createText(page,'E2E B',dateB)
  await moveScheduleToTrash(page,name); await moveScheduleToTrash(page,nameB); await openTrash(page)
  await selectPurgeMode(page,'schedules')
  const dialog = await openPurgeReview(page,2,2,0)
  const other = await context.newPage()
  try {
    await home(other); await openTrash(other); await restoreSchedule(other,nameB)
    const changed = await readDatabase(other)
    await expectOperationBlocked(dialog,'Excluir definitivamente',staleTrash)
    expect(await readDatabase(page)).toEqual(changed)
    await cancelOperation(dialog); await refreshTrash(page)
    await selectPurgeMode(page,'schedules'); await openPurgeReview(page,1,1,0); await confirmPurge(page,1,1)
    const a = changed.schedules.find(s=>s.name===name)!
    expectUnrelatedPreserved(changed,await readDatabase(page),[a.id],changed.versions.filter(v=>v.scheduleId===a.id).map(v=>v.id))
  } finally { await other.close() }
})

test('E2E-026 — MAN-20-F: limites 10/10 e liberação de vagas', async ({ page, context }) => {
  test.setTimeout(300_000)
  await historyOf(page,10)
  const origin = (await readDatabase(page)).schedules[0]
  await setText(page,'E2E versão excedente')
  const beforeVersion = await readDatabase(page)
  await blockedVersion(page,versionLimit)
  expect((await readDatabase(page)).versions).toEqual(beforeVersion.versions)
  const other = await context.newPage()
  try {
    await home(other)
    const v1 = activeVersions(beforeVersion,origin.id)[0]
    await moveVersionToTrash(other,name,1)
    await setText(page,'E2E versão nova após vaga'); await saveVersion(page)
    const atTen = await readDatabase(page)
    expect(activeVersions(atTen,origin.id)).toHaveLength(10)
    await openTrash(other)
    const restore = await openOperation(other,(await deletedVersionRow(other,v1)).getByRole('button',{name:'Restaurar versão',exact:true}),'Restaurar versão?')
    await expectOperationBlocked(restore,'Restaurar versão',versionLimit)
    expect(await readDatabase(other)).toEqual(atTen)
    await cancelOperation(restore)
    await moveVersionToTrash(other,name,1); await openTrash(other); await restoreVersion(other,v1)
    expect(activeVersions(await readDatabase(other),origin.id)).toHaveLength(10)
    // Do not start a new session until the current draft is saved.
    for (let i=1;i<=9;i++) await createText(page,`E2E cronograma ${i}`,`2026-12-${String(i).padStart(2,'0')}`)
    expect(activeSchedules(await readDatabase(page))).toHaveLength(10)
    await newIndependent(page); await setText(page,'E2E cronograma excedente','2026-12-20')
    const beforeSchedule = await readDatabase(page)
    await blockedVersion(page,scheduleLimit)
    const blocked = await readDatabase(page)
    expect(blocked.schedules).toEqual(beforeSchedule.schedules); expect(blocked.versions).toEqual(beforeSchedule.versions)
    const victim = scheduleName('2026-12-01')
    await moveScheduleToTrash(other,victim)
    await setText(page,'E2E cronograma nova vaga','2026-12-20'); await saveVersion(page)
    const full = await readDatabase(page); expect(activeSchedules(full)).toHaveLength(10)
    await openTrash(other)
    const restoreParent = await openOperation(other,deletedScheduleCard(other,victim).getByRole('button',{name:'Restaurar cronograma',exact:true}),'Restaurar cronograma?')
    await expectOperationBlocked(restoreParent,'Restaurar cronograma',scheduleLimit)
    expect(await readDatabase(other)).toEqual(full)
    await cancelOperation(restoreParent)
    await moveScheduleToTrash(other,scheduleName('2026-12-02')); await openTrash(other); await restoreSchedule(other,victim)
    expect(activeSchedules(await readDatabase(other))).toHaveLength(10)
  } finally { await other.close() }
})

test('E2E-027 — MAN-20-G: foco, teclado, Escape e controles estreitos', async ({ page }) => {
  test.setTimeout(120_000)
  await historyOf(page,1); await openScheduleList(page,1)
  const before = await readDatabase(page)
  const trigger = scheduleCard(page,name).getByRole('button',{name:'Excluir cronograma e versões',exact:true})
  for (const size of [{width:1440,height:900},{width:768,height:1024},{width:390,height:844}]) {
    await page.setViewportSize(size)
    const dialog = await openOperation(page,trigger,'Mover cronograma para a lixeira?')
    await expect(cancelButton(dialog)).toBeFocused()
    await expectDialogGeometry(dialog)
    await cancelButton(dialog).focus(); await page.keyboard.press('Tab')
    await expect(dialog.getByRole('button',{name:'Mover para a lixeira',exact:true})).toBeFocused()
    await page.keyboard.press('Shift+Tab'); await expect(cancelButton(dialog)).toBeFocused()
    await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused()
    expect(await readDatabase(page)).toEqual(before)
  }
  await openOperation(page,trigger,'Mover cronograma para a lixeira?')
  await confirmOperation(page,'Mover cronograma para a lixeira?','Mover para a lixeira')
  await expect(trigger).toHaveCount(0)
  await expect(page.getByRole('heading',{level:1,name:'Meus cronogramas'})).toBeFocused()
  await openTrash(page)
  const permanent = deletedScheduleCard(page,name).getByRole('button',{name:'Excluir permanentemente',exact:true})
  const dialog = await openOperation(page,permanent,scheduleDeleteTitle)
  await expect(cancelButton(dialog)).toBeFocused(); await expectDialogGeometry(dialog)
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.',{exact:true})).toBeVisible()
  const moved = await readDatabase(page)
  await cancelOperation(dialog); await expect(permanent).toBeFocused(); expect(await readDatabase(page)).toEqual(moved)
})

test('E2E-028 — MAN-20-H: Home, contador, atividade e foco', async ({ page, context }) => {
  test.setTimeout(150_000)
  await historyOf(page,2)
  await createText(page,'E2E B',dateB); await createText(page,'E2E C',dateC); await createText(page,'E2E D',dateD)
  await newIndependent(page); await setText(page,'E2E sem versão','2026-12-19')
  await navigate(page,'Início')
  const initial = await readDatabase(page); await expectHomeActivity(page,initial)
  expect(activeSchedules(initial)).toHaveLength(4)
  // Observe a genuine focus event if Chromium produces one. Explicit dispatch tests only the listener path otherwise.
  await page.evaluate(() => { const w=window as Window & {__c3Focus?:number}; w.__c3Focus=0; window.addEventListener('focus',()=>{w.__c3Focus=(w.__c3Focus??0)+1}) })
  const other = await context.newPage()
  try {
    await home(other); await other.bringToFront()
    await openScheduleList(other,4); await openHistory(other,scheduleCard(other,name)); await editSelected(other)
    await setText(other,'E2E atualização da origem'); await saveVersion(other)
    const updated = await readDatabase(other)
    await page.evaluate(()=>{(window as Window & {__c3Focus?:number}).__c3Focus=0})
    await page.bringToFront()
    const seen = await page.evaluate(()=>(window as Window & {__c3Focus?:number}).__c3Focus??0)
    if (seen===0) { test.info().annotations.push({type:'limite',description:'Focus nativo não observado; evento sintético testa somente listener'}); console.log('E2E-028: foco nativo não observado; fallback sintético'); await page.evaluate(()=>window.dispatchEvent(new Event('focus'))) }
    else console.log('E2E-028: evento de foco nativo observado')
    await expectHomeActivity(page,updated)
    await moveScheduleToTrash(other,nameB)
    const moved = await readDatabase(other)
    await page.bringToFront(); await page.evaluate(()=>window.dispatchEvent(new Event('focus'))); await expectHomeActivity(page,moved)
    await openTrash(other); await restoreSchedule(other,nameB)
    const restored = await readDatabase(other)
    await page.bringToFront(); await page.evaluate(()=>window.dispatchEvent(new Event('focus'))); await expectHomeActivity(page,restored)
  } finally { await other.close() }
})

test('E2E-029 — MAN-20-I: rascunho preservado após purga coletiva', async ({ page, context }) => {
  test.setTimeout(120_000)
  await historyOf(page,1); await createText(page,'E2E controle',dateB)
  await openScheduleList(page,2); await openHistory(page,scheduleCard(page,name)); await editSelected(page)
  await setText(page,'E2E conteúdo em edição após purga')
  const draftId = await activeDraftId(page), before = await readDatabase(page), origin = before.schedules.find(s=>s.name===name)!
  const other = await context.newPage()
  try {
    await home(other); await moveScheduleToTrash(other,name); await openTrash(other)
    const moved = await readDatabase(other)
    await selectPurgeMode(other,'schedules'); await openPurgeReview(other,1,1,0); await confirmPurge(other,1,1)
    const purged = await readDatabase(other)
    expectUnrelatedPreserved(moved,purged,[origin.id],moved.versions.filter(v=>v.scheduleId===origin.id).map(v=>v.id))
    expect(purged.drafts.find(d=>d.id===draftId)).toEqual(before.drafts.find(d=>d.id===draftId))
    await page.bringToFront(); await blockedVersion(page,unavailable)
    await setText(page,'E2E preservado em outra data',dateC); await blockedVersion(page,unavailable)
    await expect(textField(page)).toHaveValue('E2E preservado em outra data')
    expect(await emergency(page)).toMatchObject({date:dateC,activeMode:'free-text',freeText:'E2E preservado em outra data'})
    const final = await readDatabase(page); expect(final.schedules).toEqual(purged.schedules); expect(final.versions).toEqual(purged.versions)
    expect(final.drafts.find(d=>d.id===draftId)?.contents.freeText?.text).toBe('E2E preservado em outra data')
  } finally { await other.close() }
})

test('E2E-030 — MAN-20-J: purga individual e última versão', async ({ page, context }) => {
  test.setTimeout(120_000)
  const original = await historyOf(page,2), p=original.schedules[0], versions=activeVersions(original,p.id)
  await openScheduleList(page,1); await openHistory(page,scheduleCard(page,name)); await editSelected(page)
  const other = await context.newPage()
  try {
    await home(other); await moveVersionToTrash(other,name,1); await openTrash(other)
    const before = await readDatabase(other); await removeIndividual(other,versions[0])
    expectUnrelatedPreserved(before,await readDatabase(other),[],[versions[0].id],[p.id])
    await moveVersionToTrash(other,name,'latest'); await openTrash(other)
    const last = await readDatabase(other); await removeIndividual(other,versions[1])
    const empty = await readDatabase(other); expectUnrelatedPreserved(last,empty,[],[versions[1].id],[p.id])
    expect(activeSchedules(empty)).toHaveLength(1); expect(empty.versions).toHaveLength(0)
    await openScheduleList(other,1); await typeFilter(other).selectOption({label:'Sem versão registrada'})
    const card = scheduleCard(other,name,'Sem versão registrada',0); await expect(card).toHaveCount(1)
    await card.getByRole('button',{name:'Consultar cronograma e versões →',exact:true}).click()
    await expect(other.getByText('Nenhuma versão foi encontrada para este cronograma.',{exact:true})).toBeVisible()
    await navigate(other,'Início'); await expectHomeActivity(other,empty)
    await setText(page,'E2E origem individual purgada'); await blockedVersion(page,unavailable)
    expect((await readDatabase(page)).versions).toHaveLength(0)
    expect((await readDatabase(page)).schedules).toEqual(empty.schedules)
  } finally { await other.close() }
})

test('E2E-031 — MAN-20-K: quatro modalidades e contagem sem duplicidade', async ({ page }) => {
  test.setTimeout(240_000)
  const {state,a,b,c,av,bv,cv} = await mixedData(page)
  await expectSelectionCount(page,0,0)
  for (const [mode,s,v,i] of [['schedules',2,5,0],['versions',0,3,3],['all',2,8,3]] as const) {
    await selectPurgeMode(page,mode); const dialog = await openPurgeReview(page,s,v,i); await cancelOperation(dialog)
    expect(await readDatabase(page)).toEqual(state)
  }
  await selectPurgeMode(page,'selected'); await expectSelectionCount(page,0,0)
  await selectPurgeMode(page,'versions'); await openPurgeReview(page,0,3,3); await confirmPurge(page,0,3)
  const afterVersions=await readDatabase(page); expectUnrelatedPreserved(state,afterVersions,[],cv.map(v=>v.id),[c.id])
  await moveVersionToTrash(page,nameC,'latest'); await openTrash(page)
  const beforeAll=await readDatabase(page), last=beforeAll.versions.filter(v=>v.scheduleId===c.id && v.deletedAt!=null)
  expect(last).toHaveLength(1)
  await selectPurgeMode(page,'all'); await openPurgeReview(page,2,6,1); await confirmPurge(page,2,6)
  expectUnrelatedPreserved(beforeAll,await readDatabase(page),[a.id,b.id],[...av,...bv,...last].map(v=>v.id),[c.id])
  await expect(page.getByText('Nenhum cronograma excluído',{exact:true})).toBeVisible()
  await expect(page.getByText('Nenhuma versão excluída',{exact:true})).toBeVisible()
})

test('E2E-032 — MAN-20-L: seleção mista e limpeza', async ({ page }) => {
  // Trace local: o fluxo ultrapassou 189 s; manter asserções e dar margem ao preparo integral.
  test.setTimeout(240_000)
  const {state,a,c,av,cv} = await mixedData(page)
  await checkManual(page,name,cv.slice(0,2)); await expectSelectionCount(page,1,5)
  await refreshTrash(page); await expectSelectionCount(page,0,0)
  for (const check of await page.getByRole('checkbox',{name:'Selecionar versão',exact:true}).all()) await expect(check).not.toBeChecked()
  await checkManual(page,name,cv.slice(0,2)); await openPurgeReview(page,1,5,2); await confirmPurge(page,1,5)
  expectUnrelatedPreserved(state,await readDatabase(page),[a.id],[...av,...cv.slice(0,2)].map(v=>v.id),[c.id])
  await expect(deletedScheduleCard(page,nameB)).toHaveCount(1)
  await expect(deletedVersionCard(page,nameC).locator('.history-version-option')).toHaveCount(1)
  await expect((await deletedVersionRow(page,cv[2])).getByRole('checkbox',{name:'Selecionar versão',exact:true})).not.toBeChecked()
})

test('E2E-033 — MAN-20-M: seleção obsoleta, atomicidade e responsividade', async ({ page, context }) => {
  test.setTimeout(180_000)
  const {cv} = await mixedData(page)
  await checkManual(page,name,cv.slice(0,2)); const dialog=await openPurgeReview(page,1,5,2)
  const other=await context.newPage()
  try {
    await home(other); await openTrash(other); await restoreVersion(other,cv[0])
    const changed=await readDatabase(other)
    await expectOperationBlocked(dialog,'Excluir definitivamente',staleTrash)
    expect(await readDatabase(page)).toEqual(changed)
    await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0)
    await refreshTrash(page); await selectPurgeMode(page,'all')
    await page.setViewportSize({width:390,height:844})
    const collective=await openPurgeReview(page,2,7,2); await expectDialogGeometry(collective)
    await moveScheduleToTrash(other,nameD)
    const expanded=await readDatabase(other)
    await expectOperationBlocked(collective,'Excluir definitivamente',staleTrash)
    expect(await readDatabase(page)).toEqual(expanded)
    await page.keyboard.press('Escape'); await expect(collective).toHaveCount(0)
    await refreshTrash(page); await expect(page.getByRole('radio',{name:modes.selected,exact:true})).toBeChecked()
    await expectSelectionCount(page,0,0)
    await navigateResponsive(page,'Início'); await expectHomeActivity(page,expanded)
  } finally { await other.close() }
})
