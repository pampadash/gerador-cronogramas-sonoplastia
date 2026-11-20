import type { Locator, Page, TestInfo } from '@playwright/test'
import { expect, test } from './fixtures.ts'
import { dateA, dateField, chooseModel, setText, waitSaved, textField } from './helpers/app.ts'
import { readDatabase, activeDraft } from './helpers/storage.ts'
import { readCustomTemplateDefinition } from '../../src/templates/customTemplates.ts'
import { modelSection } from './helpers/recovery.ts'
import { visualViewports } from './helpers/visual.ts'
import { beginDynamic, targetPage, control, button, main, dynamicEvidence, type DynamicViewport } from './helpers/dynamic.ts'

const source='★ E2E D2B observação literal\nRegência: Equipe E2E B'
const versionText='★ E2E D2B — revisão pronta\n\nLinha fictícia com conteúdo preservado.'
const message='Nova versão salva no histórico. O rascunho editável continua separado.'
const dialogButton=(dialog:Locator,name:string)=>dialog.getByRole('button',{name,exact:true})
const activeVersion=(page:Page)=>readDatabase(page)
const savedStatus=(page:Page)=>page.getByRole('status').filter({hasText:message})

async function conversionScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'conversion',size)
  await beginDynamic(page)
  await targetPage(page,size,'Criar cronograma')
  await waitSaved(page)
  await chooseModel(page,'Culto de sábado')
  await dateField(page).fill(dateA)
  await page.getByLabel('Regência',{exact:true}).fill('Equipe E2E A')
  await waitSaved(page)
  const baseline=(await activeDraft(page))?.contents.visual?.templateSnapshot
  await button(page,'Texto livre').click()
  await setText(page,source,dateA)
  await button(page,/^Revisar conversão para /).click()
  const dialog=page.getByRole('dialog',{name:'Revisar conversão',exact:true})
  await expect(dialog).toBeVisible()
  const choice=dialog.getByRole('group',{name:'Regência',exact:true}).getByRole('combobox',{name:'Escolha explicitamente',exact:true})
  const back=dialogButton(dialog,'Voltar ao texto livre')
  const apply=dialogButton(dialog,'Salvar original e aplicar conversão')
  await expect(choice).toHaveValue('')
  await expect(apply).toBeDisabled()
  const before=await readDatabase(page)
  expect(before.versions).toHaveLength(0)
  await e.focus('conversion-unresolved-focus')
  await e.capture('conversion-unresolved',[
    control('escolha de conflito',choice),control('voltar ao texto livre',back),
    control('confirmar desabilitado',apply,true)
  ],choice)
  await choice.selectOption('converted')
  await expect(choice).toHaveValue('converted')
  await expect(apply).toBeEnabled()
  await e.capture('conversion-resolved',[
    control('escolha resolvida',choice),control('voltar ao texto livre',back),
    control('confirmar disponível',apply)
  ],apply)
  await apply.click()
  await expect(dialog).toHaveCount(0,{timeout:10_000})
  await expect(page.getByLabel('Regência',{exact:true})).toHaveValue('Equipe E2E B')
  await expect.poll(async()=>(await activeDraft(page))?.activeMode).toBe('visual')
  await waitSaved(page)
  const after=await activeVersion(page)
  expect(after.schedules).toHaveLength(1)
  expect(after.versions).toHaveLength(1)
  expect(after.versions[0].content).toEqual({mode:'free-text',text:source})
  expect((await activeDraft(page))?.contents.visual?.templateSnapshot).toEqual(baseline)
  expect((await activeDraft(page))?.contents.freeText?.text).toBe(source)
  await e.capture('conversion-applied',[
    control('regência reconhecida',page.getByLabel('Regência',{exact:true})),
    control('editor visual',button(page,'Editor visual')),
    control('texto livre',button(page,'Texto livre')),
    control('salvar versão',button(page,'Salvar nova versão'))
  ],page.getByLabel('Regência',{exact:true}))
  await e.finish()
}

async function reviewScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'review',size)
  await beginDynamic(page)
  await targetPage(page,size,'Criar cronograma')
  await waitSaved(page)
  await chooseModel(page,'Culto de sábado')
  await dateField(page).fill(dateA)
  await waitSaved(page)
  await button(page,'Salvar nova versão').click()
  const dialog=page.getByRole('dialog',{name:'Revisar nova versão',exact:true})
  await expect(dialog).toBeVisible()
  const cancel=dialogButton(dialog,'Voltar e editar'),confirm=dialogButton(dialog,'Confirmar salvamento')
  const pending=dialog.getByRole('heading',{name:'Pendências da revisão',exact:true})
  await expect(pending).toBeVisible()
  await expect(dialog.locator('.editor-review-warning').first()).toBeVisible()
  await expect(confirm).toBeEnabled()
  await e.focus('review-warning-focus')
  await e.capture('review-warnings',[
    control('voltar e editar',cancel),control('confirmar salvamento',confirm)
  ],pending)
  await cancel.click()
  await expect(dialog).toHaveCount(0)
  expect((await readDatabase(page)).versions).toHaveLength(0)
  await button(page,'Texto livre').click()
  await setText(page,versionText,dateA)
  await button(page,'Salvar nova versão').click()
  await expect(dialog).toBeVisible()
  const ready=dialog.getByRole('status').filter({hasText:'Nenhum campo obrigatório pendente detectado.'})
  await expect(ready).toBeVisible()
  await expect(dialog.getByRole('heading',{name:'Pendências da revisão',exact:true})).toHaveCount(0)
  await expect(confirm).toBeEnabled()
  await e.capture('review-ready',[
    control('voltar e editar',cancel),control('confirmar salvamento',confirm)
  ],ready)
  await confirm.click()
  await expect(dialog).toHaveCount(0,{timeout:10_000})
  await expect(savedStatus(page)).toBeVisible()
  await waitSaved(page)
  const after=await readDatabase(page)
  expect(after.schedules).toHaveLength(1)
  expect(after.versions).toHaveLength(1)
  expect(after.versions[0].content).toEqual({mode:'free-text',text:versionText})
  await expect(textField(page)).toHaveValue(versionText)
  await e.capture('review-saved',[
    control('texto livre',button(page,'Texto livre')),
    control('data',dateField(page)),control('conteúdo',textField(page)),
    control('salvar versão',button(page,'Salvar nova versão'))
  ],savedStatus(page))
  await e.finish()
}

async function modelsScenario(page:Page,info:TestInfo,id:string,size:DynamicViewport){
  const e=dynamicEvidence(page,info,id,'models',size)
  await beginDynamic(page)
  await targetPage(page,size,'Meus modelos')
  await button(page,'+ Novo modelo').click()
  const name=`E2E D2B ${id} personalizado`,edited=`${name} revisado`
  await page.getByLabel('Nome',{exact:true}).fill(name)
  await page.getByLabel('Cabeçalho (opcional)',{exact:true}).fill(`Cabeçalho fictício ${id}`)
  await page.getByLabel('Descrição',{exact:true}).fill('E2E definição fictícia com dois tipos de bloco e conteúdo de teste.')
  await button(page,'Adicionar bloco').click()
  const blocks=page.getByLabel('Título do bloco',{exact:true})
  await blocks.nth(0).fill('E2E conteúdo narrativo')
  await main(page).getByRole('combobox',{name:'Tipo do novo bloco',exact:true}).selectOption('hymn')
  await button(page,'Adicionar bloco').click()
  await blocks.nth(1).fill('E2E hino fictício')
  const prior=await readDatabase(page)
  expect(prior.customTemplates).toHaveLength(0)
  const save=button(page,'Salvar modelo')
  await expect(save).toBeEnabled()
  await e.capture('model-form-filled',[
    control('nome',page.getByLabel('Nome',{exact:true})),
    control('cabeçalho',page.getByLabel('Cabeçalho (opcional)',{exact:true})),
    control('descrição',page.getByRole('textbox',{name:'Descrição',exact:true})),
    control('tipo de bloco',main(page).getByRole('combobox',{name:'Tipo do novo bloco',exact:true})),
    control('primeiro título',blocks.nth(0)),control('segundo título',blocks.nth(1)),
    control('adicionar bloco',button(page,'Adicionar bloco')),
    control('salvar modelo',save)
  ],blocks.nth(1))
  await save.click()
  await expect(page.getByRole('status').filter({hasText:'Modelo salvo neste dispositivo.'})).toBeVisible()
  const card=modelSection(page,name)
  await expect(card).toHaveCount(1)
  const saved=await readDatabase(page)
  expect(saved.customTemplates).toHaveLength(1)
  expect(readCustomTemplateDefinition(saved.customTemplates[0]).blocks.map(x=>x.kind)).toEqual(['text','hymn'])
  await e.capture('model-list-saved',[
    control('novo modelo',button(page,'+ Novo modelo')),
    control('utilizar',card.getByRole('button',{name:'Utilizar',exact:true})),
    control('editar',card.getByRole('button',{name:'Editar',exact:true})),
    control('duplicar',card.getByRole('button',{name:'Duplicar',exact:true})),
    control('excluir',card.getByRole('button',{name:'Excluir',exact:true}))
  ],card)
  await card.getByRole('button',{name:'Editar',exact:true}).click()
  await page.getByLabel('Nome',{exact:true}).fill(edited)
  await page.getByLabel('Título do bloco',{exact:true}).first().fill('E2E conteúdo revisado')
  await button(page,'Salvar modelo').click()
  await expect(modelSection(page,edited)).toHaveCount(1)
  const changed=await readDatabase(page)
  expect(changed.customTemplates).toHaveLength(1)
  expect(changed.customTemplates[0].id).toBe(saved.customTemplates[0].id)
  expect(changed.customTemplates[0].definition.blocks).toHaveLength(2)
  await modelSection(page,edited).getByRole('button',{name:'Excluir',exact:true}).click()
  const group=page.getByRole('group',{name:'Confirmar exclusão',exact:true})
  await expect(group).toBeVisible()
  const cancel=group.getByRole('button',{name:'Cancelar',exact:true})
  const confirm=group.getByRole('button',{name:'Confirmar exclusão do modelo',exact:true})
  await e.capture('model-delete-inline',[
    control('confirmar exclusão',confirm),control('cancelar exclusão',cancel),
    control('novo modelo',button(page,'+ Novo modelo'))
  ],group)
  await cancel.click()
  await expect(group).toHaveCount(0)
  expect((await readDatabase(page)).customTemplates).toEqual(changed.customTemplates)
  await modelSection(page,edited).getByRole('button',{name:'Excluir',exact:true}).click()
  await confirm.click()
  await expect(page.getByRole('status').filter({hasText:'Modelo excluído. Cronogramas e rascunhos existentes foram preservados.'})).toBeVisible()
  const final=await readDatabase(page)
  expect(final.customTemplates).toHaveLength(0)
  expect(final.schedules).toEqual(prior.schedules)
  expect(final.versions).toEqual(prior.versions)
  expect(final.drafts).toEqual(prior.drafts)
  await e.finish()
}

const groups=[
  {name:'Conversão e conflitos',run:conversionScenario},
  {name:'Revisão de versões',run:reviewScenario},
  {name:'Modelos personalizados',run:modelsScenario}
]
for(const [g,group] of groups.entries())for(const [v,size] of visualViewports.entries()){
  const id=`E2E-${String(70+g*3+v).padStart(3,'0')}`
  test(`${id} — 027-D2B: ${group.name} ${size.width}x${size.height}`,async({page},info)=>{
    test.setTimeout(180_000)
    await group.run(page,info,id,size)
  })
}
