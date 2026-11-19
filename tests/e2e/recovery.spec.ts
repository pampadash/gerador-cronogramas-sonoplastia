import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium, type BrowserContext, type Page } from '@playwright/test'
import { expect, test, restrictNetwork, testOrigin } from './fixtures.ts'
import { home, openEditor, startText, setText, waitSaved, dateA, dateB, dateField, textField, chooseModel, saveVersion, blockedVersion, editSelected, navigate, emergency, confirmOperation } from './helpers/app.ts'
import { activeDraft, activeDraftId, readDatabase } from './helpers/storage.ts'
import { newIndependent, createText, scheduleName, scheduleCard, openScheduleList, openHistory, activeSchedules, activeVersions, conductor, fragment, waitVisual, searchBox, typeFilter, openDuplicate, confirmDuplicate, expectCopy } from './helpers/history.ts'
import { moveScheduleToTrash, moveVersionToTrash, openTrash, restoreSchedule, restoreVersion, selectPurgeMode, openPurgeReview, confirmPurge, deletedVersionRow, deletedScheduleCard, expectUnrelatedPreserved, expectHomeActivity, expectDialogGeometry, scheduleLimit, cancelOperation } from './helpers/trash.ts'
import { currentDraft, openRecoveryReview, recover, expectRecoveryBlocked, expectHistoryPreserved, expectDraftsPreserved, switchMode, preview, createCustomModel, editCustomModel, deleteCustomModel, modelSection, expectLiteralContent } from './helpers/recovery.ts'

const dateC='2026-12-05', dateD='2026-12-12'
const name=scheduleName(dateA), nameB=scheduleName(dateB)
const unavailable=/origem não está mais ativo/
const literal='  E2E ação — bênção · ✦ ✓\n\n• coração, nº 01  '
async function visual(page:Page,value:string,fragments:string[],date=dateA) {
  await chooseModel(page,'Culto de sábado')
  await dateField(page).fill(date); await conductor(page).fill(value)
  for(let i=0;i<fragments.length;i++) {
    await page.getByRole('button',{name:'+ Adicionar trecho literal',exact:true}).click()
    await page.getByRole('textbox',{name:`Trecho ${i+1}`,exact:true}).fill(fragments[i])
  }
  await waitVisual(page,date,value,fragments[0])
  await expect.poll(async()=> (await activeDraft(page))?.contents.visual?.freeTextBlocks).toEqual(fragments)
  await waitSaved(page)
}
async function freshReader(context:BrowserContext) {
  const reader=await context.newPage(); await home(reader); await openEditor(reader); return reader
}
async function removeOptional(page:Page) {
  const block=page.locator('.editor-block').filter({has:page.getByRole('heading',{name:'Momentos Prévios 2',exact:true})})
  await block.getByRole('button',{name:'Remover desta cópia',exact:true}).click()
  await expect.poll(async()=> (await activeDraft(page))?.contents.visual?.removedBlockIds).toContain('pre-moments-2')
  await waitSaved(page)
}

test('E2E-034 — MAN-21-A: recuperação após encerramento normal do navegador',async ({baseURL},testInfo)=>{
  test.setTimeout(150_000)
  expect(baseURL).toBe(testOrigin)
  // Dedicated temporary profile, never the actual browser profile. No storageState import.
  const profile=await mkdtemp(join(tmpdir(),'cronossom-e2e034-'))
  let persistent:BrowserContext|undefined
  async function launch() {
    const ctx=await chromium.launchPersistentContext(profile,{headless:true,baseURL:testOrigin,locale:'pt-BR',timezoneId:'America/Belem',viewport:{width:1440,height:900},serviceWorkers:'block',acceptDownloads:true})
    persistent=ctx
    await restrictNetwork(ctx,testOrigin)
    return ctx
  }
  try {
    const first=await launch(), page=await first.newPage()
    await startText(page,literal)
    const source=await currentDraft(page), before=await readDatabase(page)
    expect(before.schedules).toHaveLength(0); expect(before.versions).toHaveLength(0)
    expect(source.contents.freeText?.text).toBe(literal)
    await first.close(); persistent=undefined
    const second=await launch(), reopened=await second.newPage()
    await home(reopened)
    expect(await readDatabase(reopened)).toEqual(before)
    await openEditor(reopened)
    expect(await activeDraftId(reopened)).not.toBe(source.id)
    const dialog=await openRecoveryReview(reopened,source)
    const unchanged=await readDatabase(reopened)
    await cancelOperation(dialog)
    expect(await readDatabase(reopened)).toEqual(unchanged)
    const copy=await recover(reopened,source)
    await expect(textField(reopened)).toHaveValue(literal)
    expect(copy.contents.freeText?.text).toBe(literal)
    await testInfo.attach('E2E-034-reabertura',{body:JSON.stringify({sourceId:source.id,copyId:copy.id,sourceRevision:source.updatedAt,normalBrowserClose:true,historyCreated:false}),contentType:'application/json'})
    console.log('E2E-034: encerramento normal e reabertura do mesmo perfil temporário comprovados')
  } finally {
    // If close fails, retain the profile rather than delete an open browser directory.
    if(persistent) await persistent.close()
    await rm(profile,{recursive:true,force:true,maxRetries:3,retryDelay:100})
  }
})

test('E2E-035 — MAN-21-B: data, dois modos, snapshot, omissões e fragmentos',async ({page})=>{
  test.setTimeout(120_000)
  await home(page); await openEditor(page)
  await visual(page,'E2E regência original',[literal,'E2E segundo trecho'])
  await removeOptional(page)
  await switchMode(page,'free-text'); await setText(page,'E2E texto livre independente\n\n' + literal)
  const source=await currentDraft(page)
  expect(source.contents.visual?.templateSnapshot?.id).toBe('saturday')
  expect(source.contents.visual?.removedBlockIds).toContain('pre-moments-2')
  expect(source.contents.visual?.freeTextBlocks).toEqual([literal,'E2E segundo trecho'])
  await newIndependent(page); await setText(page,'E2E rascunho atual de controle',dateB)
  const copy=await recover(page,source)
  await expect(textField(page)).toHaveValue(source.contents.freeText!.text)
  await switchMode(page,'visual'); await waitVisual(page,dateA,'E2E regência original',literal)
  await expect(page.getByRole('textbox',{name:'Trecho 2',exact:true})).toHaveValue('E2E segundo trecho')
  const omittedBlock=page.locator('.editor-block-removed').filter({has:page.getByText('Momentos Prévios 2',{exact:true})})
  await expect(omittedBlock).toHaveCount(1)
  await expect(omittedBlock.getByText('Este bloco será omitido desta cópia.',{exact:true})).toBeVisible()
  await expect(omittedBlock.getByRole('button',{name:'Restaurar',exact:true})).toBeVisible()
  await conductor(page).fill('E2E regência só da cópia'); await waitVisual(page,dateA,'E2E regência só da cópia',literal)
  await switchMode(page,'free-text'); await setText(page,'E2E texto só da cópia')
  const state=await readDatabase(page)
  expect(state.drafts.find(d=>d.id===source.id)).toEqual(source)
  expect(state.drafts.find(d=>d.id===copy.id)?.contents.freeText?.text).toBe('E2E texto só da cópia')
  expect(state.schedules).toHaveLength(0); expect(state.versions).toHaveLength(0)
})

test('E2E-036 — MAN-21-C: snapshot de modelo alterado e excluído',async ({page,context})=>{
  test.setTimeout(180_000)
  const originalName='E2E Modelo original', revisedName='E2E Modelo alterado', originalBlock='E2E Bloco original', revisedBlock='E2E Bloco alterado'
  await home(page); await createCustomModel(page,originalName,originalBlock)
  const model=(await readDatabase(page)).customTemplates[0]
  await modelSection(page,originalName).getByRole('button',{name:'Utilizar',exact:true}).click()
  await expect(page.getByRole('heading',{level:1,name:'Criar cronograma'})).toBeVisible()
  await waitSaved(page)
  await expect(page.getByRole('heading',{level:2,name:originalName,exact:true})).toBeVisible()
  await dateField(page).fill(dateA)
  await page.getByLabel('Conteúdo',{exact:true}).fill('E2E valor histórico')
  await expect.poll(async()=> Object.values((await activeDraft(page))?.contents.visual?.values ?? {})).toContainEqual({value:'E2E valor histórico'})
  await waitSaved(page)
  const source=await currentDraft(page), snapshot=source.contents.visual?.templateSnapshot
  expect(snapshot).toEqual(model.definition)
  await newIndependent(page); await setText(page,'E2E controle',dateB)
  const other=await context.newPage()
  try {
    await home(other); await editCustomModel(other,originalName,revisedName,revisedBlock)
    const revised=(await readDatabase(other)).customTemplates[0]
    expect(revised.id).toBe(model.id); expect(revised.definition).not.toEqual(snapshot)
    const first=await recover(page,source)
    await expect(page.getByRole('heading',{level:2,name:originalName,exact:true})).toBeVisible()
    await expect(page.getByLabel('Conteúdo',{exact:true})).toHaveValue('E2E valor histórico')
    await expect(preview(page)).toContainText(originalBlock)
    await expect(preview(page)).not.toContainText(revisedBlock)
    await deleteCustomModel(other,revisedName)
    expect((await readDatabase(other)).customTemplates).toHaveLength(0)
    // A second copy from the same source after deletion, not from the first copy.
    await newIndependent(page); await setText(page,'E2E controle após exclusão',dateC)
    const second=await recover(page,source)
    expect(second.id).not.toBe(first.id)
    expect(second.contents.visual?.templateSnapshot).toEqual(snapshot)
    await expect(page.getByRole('heading',{level:2,name:originalName,exact:true})).toBeVisible()
    await expect(preview(page)).toContainText(originalBlock)
    await expect(page.getByLabel('Conteúdo',{exact:true})).toHaveValue('E2E valor histórico')
    const final=await readDatabase(page)
    expect(final.customTemplates).toHaveLength(0); expect(final.drafts.find(d=>d.id===first.id)).toEqual(first)
    expect(final.drafts.find(d=>d.id===source.id)).toEqual(source)
  } finally { await other.close() }
})

test('E2E-037 — MAN-21-D: origem purgada e salvamento independente',async ({page,context})=>{
  test.setTimeout(120_000)
  await startText(page,'E2E origem histórica'); await saveVersion(page)
  const original=await readDatabase(page), parent=original.schedules[0], version=original.versions[0]
  await openScheduleList(page,1); await openHistory(page,scheduleCard(page,name)); await editSelected(page)
  await setText(page,'E2E recuperação após purga')
  const source=await currentDraft(page)
  const reader=await context.newPage()
  try {
    await home(reader); await moveScheduleToTrash(reader,name); await openTrash(reader)
    await selectPurgeMode(reader,'schedules'); await openPurgeReview(reader,1,1,0); await confirmPurge(reader,1,1)
    const purged=await readDatabase(reader)
    expect(purged.schedules).toHaveLength(0); expect(purged.versions).toHaveLength(0)
    expect(purged.drafts.find(d=>d.id===source.id)).toEqual(source)
    await blockedVersion(page,unavailable)
    expect((await readDatabase(page)).schedules).toHaveLength(0)
    expect((await readDatabase(page)).drafts.find(d=>d.id===source.id)).toEqual(source)
    await openEditor(reader); const copy=await recover(reader,source)
    await expect(textField(reader)).toHaveValue('E2E recuperação após purga')
    await saveVersion(reader)
    const saved=await readDatabase(reader)
    expect(saved.schedules).toHaveLength(1); expect(saved.versions).toHaveLength(1)
    expect(saved.schedules[0].id).not.toBe(parent.id); expect(saved.versions[0].id).not.toBe(version.id)
    expect(saved.versions[0]).toMatchObject({scheduleId:saved.schedules[0].id,date:dateA,content:{mode:'free-text',text:'E2E recuperação após purga'}})
    expect(saved.drafts.find(d=>d.id===source.id)).toEqual(source)
    expect(saved.drafts.find(d=>d.id===copy.id)?.contents).toEqual(copy.contents)
  } finally { await reader.close() }
})

test('E2E-038 — MAN-21-E: confirmação obsoleta e duas cópias independentes',async ({page,context})=>{
  test.setTimeout(180_000)
  await startText(page,'E2E revisão um')
  const firstRevision=await currentDraft(page)
  const reader=await freshReader(context)
  try {
    await setText(reader,'E2E rascunho de controle',dateB)
    const dialog=await openRecoveryReview(reader,firstRevision), readerId=await activeDraftId(reader)
    await setText(page,'E2E revisão dois')
    const source=await currentDraft(page)
    expect(source.id).toBe(firstRevision.id); expect(source.updatedAt>firstRevision.updatedAt).toBe(true)
    const changed=await readDatabase(reader)
    await expectRecoveryBlocked(dialog)
    expect(await readDatabase(reader)).toEqual(changed)
    expect(await activeDraftId(reader)).toBe(readerId)
    await cancelOperation(dialog)
    const first=await recover(reader,source)
    const secondReader=await freshReader(context)
    try {
      await setText(secondReader,'E2E segundo controle',dateC)
      const second=await recover(secondReader,source)
      expect(second.id).not.toBe(first.id)
      await setText(reader,'E2E edição exclusiva da primeira cópia')
      const final=await readDatabase(reader)
      expect(final.drafts.find(d=>d.id===source.id)).toEqual(source)
      expect(final.drafts.find(d=>d.id===second.id)).toEqual(second)
      expect(final.drafts.find(d=>d.id===first.id)?.contents.freeText?.text).toBe('E2E edição exclusiva da primeira cópia')
      expectHistoryPreserved(changed,final)
    } finally { await secondReader.close() }
  } finally { await reader.close() }
})

test('E2E-039 — MAN-21-F: confirmação de remoção, foco e histórico',async ({page})=>{
  test.setTimeout(120_000)
  await home(page); await openEditor(page); await visual(page,'E2E regência',['E2E trecho preservado','E2E trecho removível'])
  await saveVersion(page)
  const before=await readDatabase(page)
  const row=page.locator('.editor-review-fragment').filter({has:page.getByRole('textbox',{name:'Trecho 2',exact:true})})
  const trigger=row.getByRole('button',{name:'Remover trecho',exact:true})
  const title='Remover trecho literal?'
  const dialog=page.getByRole('dialog',{name:title,exact:true})
  const cancel=dialog.getByRole('button',{name:'Cancelar',exact:true}), confirm=dialog.getByRole('button',{name:'Remover trecho',exact:true})
  await trigger.click(); await expect(dialog).toBeVisible(); await expect(cancel).toBeFocused()
  await expect(dialog.getByText('Esta ação não poderá ser desfeita.',{exact:true})).toBeVisible()
  await page.keyboard.press('Tab'); await expect(confirm).toBeFocused()
  await page.keyboard.press('Shift+Tab'); await expect(cancel).toBeFocused()
  await page.keyboard.press('Escape'); await expect(dialog).toHaveCount(0); await expect(trigger).toBeFocused()
  expect(await readDatabase(page)).toEqual(before)
  await trigger.click(); await cancelOperation(dialog); await expect(trigger).toBeFocused()
  expect(await readDatabase(page)).toEqual(before)
  await trigger.click(); await expectDialogGeometry(dialog)
  await confirmOperation(page,title,'Remover trecho')
  await expect(trigger).toHaveCount(0)
  // Last fragment's trigger really disappears. Do not force or silently accept BODY focus.
  await expect(page.getByRole('heading',{level:1,name:'Criar cronograma',exact:true})).toBeFocused()
  await expect.poll(async()=> (await activeDraft(page))?.contents.visual?.freeTextBlocks).toEqual(['E2E trecho preservado'])
  await waitSaved(page)
  await expect(fragment(page)).toHaveValue('E2E trecho preservado')
  const after=await readDatabase(page); expectHistoryPreserved(before,after)
  const draftId=await activeDraftId(page)
  expect(after.drafts.map(d=>d.id)).toEqual(before.drafts.map(d=>d.id))
  for(const d of before.drafts.filter(d=>d.id!==draftId)) expect(after.drafts.find(a=>a.id===d.id)).toEqual(d)
  await openScheduleList(page,1); await openHistory(page,scheduleCard(page,name))
  await expect(page.getByText('E2E trecho removível',{exact:true})).toBeVisible()
})

test('E2E-040 — MAN-21-G: Unicode, símbolos, quebras e JSON de emergência',async ({page})=>{
  test.setTimeout(120_000)
  await home(page); await openEditor(page)
  const value='E2E João, Conceição — ação nº 01 ✦'
  const free='  PROGRAMAÇÃO — SÁBADO\n\n● Regência: João e Conceição\n• Canção: Gratidão\n' + literal
  await visual(page,value,[literal]); await expect(preview(page)).toContainText(value)
  const visualPreview=await preview(page).textContent(); expect(visualPreview).toContain(literal)
  await saveVersion(page)
  await switchMode(page,'free-text'); await setText(page,free)
  await expectLiteralContent(preview(page),free); await saveVersion(page)
  const source=await currentDraft(page), historical=await readDatabase(page)
  expect(source.contents.freeText?.text).toBe(free)
  expect(source.contents.visual?.freeTextBlocks).toEqual([literal])
  expect(historical.versions.find(v=>v.content.mode==='free-text')?.content).toEqual({mode:'free-text',text:free})
  await openScheduleList(page,1); await openHistory(page,scheduleCard(page,name))
  await expectLiteralContent(page.locator('pre.history-free-text'),free)
  await openEditor(page); await newIndependent(page); await setText(page,'E2E controle',dateB)
  const copy=await recover(page,source); await expect(textField(page)).toHaveValue(free)
  await expectLiteralContent(preview(page),free)
  expect(await emergency(page)).toMatchObject({date:dateA,activeMode:'free-text',freeText:free,freeTextBlocks:[literal]})
  await switchMode(page,'visual'); await waitVisual(page,dateA,value,literal)
  await expectLiteralContent(preview(page),visualPreview!)
  expect(await emergency(page)).toMatchObject({activeMode:'visual',freeText:free,freeTextBlocks:[literal]})
  const final=await readDatabase(page); expectHistoryPreserved(historical,final)
  expect(final.drafts.find(d=>d.id===source.id)).toEqual(source)
  expect(final.drafts.find(d=>d.id===copy.id)?.contents).toEqual(copy.contents)
})

test('E2E-041 — MAN-21-H: regressão integrada de histórico, filtros, duplicação e lixeira',async ({page})=>{
  test.setTimeout(240_000)
  await home(page); await openEditor(page); await visual(page,'E2E regência integrada',['E2E fragmento integrado']); await saveVersion(page)
  const source=await currentDraft(page)
  await createText(page,'E2E histórico texto',dateB); await setText(page,'E2E histórico texto 2',dateB); await saveVersion(page)
  const before=await readDatabase(page), visualParent=before.schedules.find(s=>s.name===name)!, textParent=before.schedules.find(s=>s.name===nameB)!
  await openScheduleList(page,2); await searchBox(page).fill('2026-11-21'); await expect(scheduleCard(page,name)).toHaveCount(1); await expect(scheduleCard(page,nameB)).toHaveCount(0)
  await searchBox(page).clear(); await typeFilter(page).selectOption('free-text'); await expect(scheduleCard(page,nameB)).toHaveCount(1); await expect(scheduleCard(page,name)).toHaveCount(0)
  await typeFilter(page).selectOption(''); await openHistory(page,scheduleCard(page,name)); await expect(page.getByText('E2E fragmento integrado',{exact:true})).toBeVisible()
  const duplicate=await openDuplicate(page); await confirmDuplicate(page,duplicate,`${name} (Cópia)`)
  const copied=await readDatabase(page), copy=expectCopy(before,copied,visualParent,activeVersions(before,visualParent.id))
  const older=activeVersions(copied,textParent.id)[0]
  await moveVersionToTrash(page,nameB,1); await moveScheduleToTrash(page,`${name} (Cópia)`)
  await openTrash(page); await restoreVersion(page,older); await restoreSchedule(page,`${name} (Cópia)`)
  const restored=await readDatabase(page); expect(activeVersions(restored,textParent.id)).toHaveLength(2); expect(activeSchedules(restored)).toHaveLength(3)
  await moveVersionToTrash(page,nameB,1); await moveScheduleToTrash(page,`${name} (Cópia)`); await openTrash(page)
  const mixed=await readDatabase(page); await selectPurgeMode(page,'selected')
  await deletedScheduleCard(page,`${name} (Cópia)`).getByRole('checkbox',{name:'Selecionar cronograma e todas as versões',exact:true}).check()
  // Leave the individual version unselected to exercise mixed-category preservation.
  await expect((await deletedVersionRow(page,older)).getByRole('checkbox',{name:'Selecionar versão',exact:true})).not.toBeChecked()
  await openPurgeReview(page,1,1,0); await confirmPurge(page,1,1)
  const purged=await readDatabase(page); expectUnrelatedPreserved(mixed,purged,[copy.id],mixed.versions.filter(v=>v.scheduleId===copy.id).map(v=>v.id))
  await openEditor(page); await recover(page,source)
  await waitVisual(page,dateA,'E2E regência integrada','E2E fragmento integrado')
  const final=await readDatabase(page); expectHistoryPreserved(purged,final)
  expect(final.schedules.find(s=>s.id===visualParent.id)).toEqual(visualParent)
  await expectDraftsPreserved(purged,final)
})

test('E2E-042 — MAN-21-I: limites 10/10, Home e recuperação sem consumir vaga',async ({page,context})=>{
  test.setTimeout(300_000)
  await startText(page,'E2E versão 1'); await saveVersion(page)
  for(let i=2;i<=10;i++){await setText(page,`E2E versão ${i}`); await saveVersion(page)}
  const source=await currentDraft(page), original=(await readDatabase(page)).schedules[0]
  for(let i=1;i<=9;i++) await createText(page,`E2E cronograma ${i}`,`2026-12-${String(i).padStart(2,'0')}`)
  await newIndependent(page); await setText(page,'E2E controle sem histórico',dateD)
  const full=await readDatabase(page)
  expect(activeSchedules(full)).toHaveLength(10); expect(activeVersions(full,original.id)).toHaveLength(10)
  const copy=await recover(page,source)
  const recovered=await readDatabase(page); expectHistoryPreserved(full,recovered)
  const other=await context.newPage()
  try {
    await home(other); await expectHomeActivity(other,full)
    await blockedVersion(page,scheduleLimit)
    const blocked=await readDatabase(page); expectHistoryPreserved(full,blocked)
    expect(blocked.drafts.find(d=>d.id===copy.id)?.contents).toEqual(copy.contents)
    await expectHomeActivity(other,full)
    await moveScheduleToTrash(other,scheduleName('2026-12-01'))
    // An actual edit retries autosave after the blocked historical save, then save explicitly.
    await setText(page,'E2E cópia independente após vaga'); await saveVersion(page)
    const final=await readDatabase(page), added=final.schedules.filter(s=>!full.schedules.some(old=>old.id===s.id))
    expect(activeSchedules(final)).toHaveLength(10); expect(added).toHaveLength(1)
    expect(added[0].id).not.toBe(original.id); expect(activeVersions(final,original.id)).toEqual(activeVersions(full,original.id))
    expect(activeVersions(final,added[0].id)).toHaveLength(1)
    expect(activeVersions(final,added[0].id)[0].content).toEqual({mode:'free-text',text:'E2E cópia independente após vaga'})
    expect(final.drafts.find(d=>d.id===source.id)).toEqual(source)
    await navigate(other,'Início'); await expectHomeActivity(other,final)
  } finally { await other.close() }
})
