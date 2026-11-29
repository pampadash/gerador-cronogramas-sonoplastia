import type { Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { dateA,dateB,dateField,startText,setText,saveVersion,chooseModel,textField,waitSaved,waitText,openEditor } from './helpers/app.ts'
import { createText,scheduleName,scheduleCard,conductor,fragment,waitVisual,activeSchedules,activeVersions } from './helpers/history.ts'
import { readDatabase,activeDraft } from './helpers/storage.ts'
import { expectHomeActivity,openOperation,cancelOperation,expectDialogGeometry,deletedScheduleCard,navigateResponsive } from './helpers/trash.ts'
import { visualViewports } from './helpers/visual.ts'
import { beginDynamic,targetPage,control,main,button,dynamicEvidence,type DynamicViewport } from './helpers/dynamic.ts'

const dateC='2026-12-05',dateD='2026-12-12'
const literal='  E2E ação — bênção · ✦ ✓\n\n• coração, nº 01  '
const longText=`${literal}\n${'E2E-LINHA-LONGA-'.repeat(18)}\n\n${Array.from({length:18},(_,i)=>`Linha fictícia ${i+1}: revisão e organização da programação.`).join('\n')}\n  fim  `
const validUrl='https://example.com/video-e2e'
const invalidUrl='video-e2e-sem-protocolo'
const block=(page:Page,title:string)=>main(page).locator('.editor-block:not(.editor-block-removed)').filter({has:page.getByRole('heading',{name:title,exact:true})})
const baseControls=(page:Page)=>[control('editor visual',button(page,'Editor visual')),control('texto livre',button(page,'Texto livre')),control('data',dateField(page)),control('recuperação',button(page,'Listar rascunhos')),control('salvar versão',button(page,'Salvar nova versão')),control('exportar emergência',button(page,'Exportar rascunho de emergência'))]
async function homeScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'home',size)
  await beginDynamic(page)
  await startText(page,'E2E D2A cronograma A versão 1');await saveVersion(page)
  await setText(page,'E2E D2A cronograma A versão 2');await saveVersion(page)
  await createText(page,'E2E D2A cronograma B',dateB)
  await createText(page,'E2E D2A cronograma C',dateC)
  await createText(page,'E2E D2A cronograma D',dateD)
  const before=await readDatabase(page),a=before.schedules.find(s=>s.name===scheduleName(dateA))!
  expect(before.schedules).toHaveLength(4);expect(before.versions).toHaveLength(5);expect(activeVersions(before,a.id)).toHaveLength(2)
  await targetPage(page,size,'Início');await expectHomeActivity(page,before)
  const homeControls=()=>[control('criar na hero',main(page).locator('.cr10-chapter--one').getByRole('button',{name:'Criar cronograma',exact:true})),control('histórico na hero',main(page).locator('.cr10-chapter--one').getByRole('button',{name:'Meus cronogramas',exact:true})),control('histórico',button(page,'Abrir histórico')),...[0,1,2].map(i=>control(`atividade ${i+1}`,main(page).locator('.recent-section .action-grid .action-card').nth(i)))]
  await e.capture('home-populated',homeControls())
  await navigateResponsive(page,'Meus cronogramas')
  const trigger=scheduleCard(page,a.name).getByRole('button',{name:'Excluir cronograma e versões',exact:true})
  const dialog=await openOperation(page,trigger,'Mover cronograma para a lixeira?')
  const cancel=dialog.getByRole('button',{name:'Cancelar',exact:true}),confirm=dialog.getByRole('button',{name:'Mover para a lixeira',exact:true})
  await expect(cancel).toBeFocused();await e.focus('trash-initial')
  await page.keyboard.press('Tab');await expect(confirm).toBeFocused();await e.focus('trash-tab')
  await page.keyboard.press('Shift+Tab');await expect(cancel).toBeFocused()
  await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(trigger).toBeFocused();await e.focus('trash-escape')
  expect(await readDatabase(page)).toEqual(before)
  await openOperation(page,trigger,'Mover cronograma para a lixeira?');await expectDialogGeometry(dialog);await confirm.click()
  await expect(dialog).toHaveCount(0);await expect(trigger).toHaveCount(0)
  await expect(page.getByRole('heading',{level:1,name:'Meus cronogramas',exact:true})).toBeFocused();await e.focus('trash-confirmed')
  const moved=await readDatabase(page);expect(activeSchedules(moved)).toHaveLength(3);expect(moved.versions).toEqual(before.versions)
  expect(moved.schedules.find(s=>s.id===a.id)?.deletedAt).not.toBeNull()
  for(const s of before.schedules.filter(s=>s.id!==a.id))expect(moved.schedules.find(x=>x.id===s.id)).toEqual(s)
  expect(moved.drafts).toEqual(before.drafts);expect(moved.customTemplates).toEqual(before.customTemplates)
  await navigateResponsive(page,'Início');await expectHomeActivity(page,moved);await e.capture('home-after-trash',homeControls())
  await navigateResponsive(page,'Lixeira')
  const restore=deletedScheduleCard(page,a.name).getByRole('button',{name:'Restaurar cronograma',exact:true})
  const restoreDialog=await openOperation(page,restore,'Restaurar cronograma?')
  await expectDialogGeometry(restoreDialog);await cancelOperation(restoreDialog);await expect(restore).toBeFocused()
  expect(await readDatabase(page)).toEqual(moved)
  await openOperation(page,restore,'Restaurar cronograma?');await restoreDialog.getByRole('button',{name:'Restaurar cronograma',exact:true}).click()
  await expect(restoreDialog).toHaveCount(0);await expect(deletedScheduleCard(page,a.name)).toHaveCount(0)
  const restored=await readDatabase(page);expect(activeSchedules(restored)).toHaveLength(4);expect(restored.versions).toEqual(before.versions);expect(restored.drafts).toEqual(before.drafts);expect(restored.customTemplates).toEqual(before.customTemplates)
  expect(restored.schedules.find(s=>s.id===a.id)?.deletedAt).toBeNull()
  for(const s of before.schedules.filter(s=>s.id!==a.id))expect(restored.schedules.find(x=>x.id===s.id)).toEqual(s)
  await navigateResponsive(page,'Início');await expectHomeActivity(page,restored);await e.capture('home-after-restore',homeControls());await e.finish()
}
async function visualScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'visual',size)
  await beginDynamic(page);await targetPage(page,size,'Criar cronograma');await waitSaved(page);await chooseModel(page,'Culto de sábado')
  await dateField(page).fill(dateA);await conductor(page).fill('Equipe E2E A')
  const singer=page.getByLabel('Cantor(a) do Dia',{exact:true});await singer.fill('Equipe E2E B')
  const hymn=block(page,'Hino Inicial (E.S.)'),hymnName=hymn.getByLabel('Nome do Hino/Música',{exact:true}),hymnNumber=hymn.getByLabel('Nº no NHA/Nome da Coletânea',{exact:true})
  await hymnName.fill('Hino fictício de teste');await hymnNumber.fill('123')
  const video=block(page,'Informativo Mundial das Missões').getByLabel('Link do vídeo',{exact:true});await video.fill(validUrl)
  const music=main(page).locator('.editor-block').filter({has:page.getByRole('heading',{name:'Mensagem Musical',exact:true})}).first()
  const song=music.getByLabel('Nome da Música',{exact:true}),artist=music.getByLabel('Cantor, compositor, grupo ou artista',{exact:true}),musicLink=music.getByLabel('Link',{exact:true})
  await song.fill('Música fictícia E2E');await artist.fill('Equipe E2E C');await musicLink.fill(validUrl)
  const announcements=block(page,'Anúncios');await announcements.getByRole('button',{name:/^\+ Adicionar anúncio/}).click()
  const announcement=announcements.getByLabel('Nome do Anúncio 1',{exact:true}),presentation=announcements.getByRole('combobox',{name:'Tipo de apresentação',exact:true})
  const announcementText='Anúncio fictício — '+ 'programação e organização '.repeat(6)
  await announcement.fill(announcementText);await presentation.selectOption('Imagem')
  await button(page,'+ Adicionar trecho literal').click();await fragment(page).fill(literal);await waitVisual(page,dateA,'Equipe E2E A',literal)
  const filled=await activeDraft(page);expect(filled?.contents.visual?.values).toMatchObject({conductor:{value:'Equipe E2E A'},'singer-of-the-day':{value:'Equipe E2E B'},'opening-hymn-sabbath-school':{name:'Hino fictício de teste',number:'123'},'world-mission-report':{value:validUrl},'musical-message-1':{song:'Música fictícia E2E',responsible:'Equipe E2E C',link:validUrl},announcements:{items:[{name:announcementText,type:'Imagem'}]}})
  const controls=()=>[...baseControls(page),control('regência',conductor(page)),control('cantor',singer),control('hino',hymnName),control('número',hymnNumber),control('vídeo',video),control('música',song),control('artista',artist),control('link musical',musicLink),control('anúncio',announcement),control('tipo',presentation),control('fragmento',fragment(page)),control('copiar',button(page,'Copiar para WhatsApp'))]
  await e.capture('visual-filled',controls(),conductor(page))
  const optional=block(page,'Momentos Prévios 2');await optional.getByRole('button',{name:'Remover desta cópia',exact:true}).click()
  await expect.poll(async()=> (await activeDraft(page))?.contents.visual?.removedBlockIds).toContain('pre-moments-2');await waitSaved(page)
  const omitted=main(page).locator('.editor-block-removed').filter({has:page.getByText('Momentos Prévios 2',{exact:true})})
  await expect(omitted.getByText('Este bloco será omitido desta cópia.',{exact:true})).toBeVisible()
  const restore=omitted.getByRole('button',{name:'Restaurar',exact:true})
  await e.capture('visual-omitted',[...controls(),control('restaurar bloco',restore)],restore)
  await video.fill(invalidUrl);await expect(block(page,'Informativo Mundial das Missões').getByRole('status')).toHaveText('Endereço inválido. Use um link completo começando com https:// ou http://.')
  await expect.poll(async()=> (await activeDraft(page))?.contents.visual?.values['world-mission-report']).toEqual({value:invalidUrl});await waitSaved(page)
  await e.capture('visual-invalid-link',controls(),video)
  const final=await readDatabase(page);expect(final.schedules).toHaveLength(0);expect(final.versions).toHaveLength(0);expect(final.customTemplates).toHaveLength(0)
  const draft=await activeDraft(page);expect(draft?.contents.visual?.freeTextBlocks).toEqual([literal]);expect(draft?.contents.visual?.removedBlockIds).toContain('pre-moments-2');expect(draft?.contents.visual?.templateSnapshot).toEqual(filled?.contents.visual?.templateSnapshot)
  await e.finish()
}
async function textScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'text',size)
  await beginDynamic(page);await openEditor(page);await targetPage(page,size,'Criar cronograma');await waitSaved(page)
  await button(page,'Texto livre').click();await setText(page,longText);await waitText(page,longText)
  const pre=main(page).locator('pre.whatsapp-preview');await expect.poll(()=>pre.textContent()).toBe(longText)
  const controls=()=>[...baseControls(page),control('conteúdo',textField(page)),control('copiar',button(page,'Copiar para WhatsApp')),control('modelo para conversão',button(page,'Selecionar modelo para conversão'))]
  await e.capture('free-text-filled',controls(),textField(page))
  const before=await readDatabase(page);expect(before.schedules).toHaveLength(0);expect(before.versions).toHaveLength(0)
  await e.capture('free-text-preview',controls(),pre)
  expect(await readDatabase(page)).toEqual(before)
  await saveVersion(page)
  const after=await readDatabase(page);expect(after.schedules).toHaveLength(1);expect(after.versions).toHaveLength(1);expect(after.versions[0].content).toEqual({mode:'free-text',text:longText});expect(after.customTemplates).toEqual(before.customTemplates)
  await expect(textField(page)).toHaveValue(longText);await expect.poll(()=>pre.textContent()).toBe(longText)
  await e.capture('free-text-saved',controls(),page.getByRole('status').filter({hasText:'Nova versão salva no histórico. O rascunho editável continua separado.'}));await e.finish()
}
const groups=[{name:'Home preenchida',run:homeScenario},{name:'Editor visual',run:visualScenario},{name:'Texto livre',run:textScenario}]
for(const [g,group] of groups.entries())for(const [v,size] of visualViewports.entries()){
  const id=`E2E-${String(61+g*3+v).padStart(3,'0')}`
  test(`${id} — 027-D2A: ${group.name} ${size.width}x${size.height}`,async({page},info)=>{
    test.setTimeout(180_000);await group.run(page,info,id,size)
  })
}
