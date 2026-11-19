import { writeFile } from 'node:fs/promises'
import type { Locator, Page, TestInfo } from '@playwright/test'
import { expect } from '../fixtures.ts'
import { home } from './app.ts'
import { readDatabase } from './storage.ts'
import { navigateResponsive } from './trash.ts'

export type DynamicViewport = { width: number; height: number }
export type DynamicControl = { name: string; locator: Locator; disabled?: boolean }
export const control = (name: string, locator: Locator, disabled = false): DynamicControl => ({ name, locator, disabled })
export const main = (page: Page) => page.getByRole('main')
export const button = (page: Page, name: string | RegExp) => main(page).getByRole('button', { name, exact: typeof name === 'string' })
export const heading = (page: Page, name: string) => main(page).getByRole('heading', { name, exact: true })
export async function beginDynamic(page: Page) {
  await page.setViewportSize({width:1440,height:900})
  await home(page)
  expect(await readDatabase(page)).toEqual({schedules:[],versions:[],customTemplates:[],drafts:[]})
}
export async function targetPage(page: Page, size: DynamicViewport, label: string) {
  await page.setViewportSize(size)
  await navigateResponsive(page,label)
  await expect(page.getByRole('heading',{level:1,name:label==='Início'?'Visão geral':label,exact:true})).toBeVisible()
}
async function stable(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
}
async function top(page: Page) {
  await page.evaluate(() => window.scrollTo({top:0,left:0,behavior:'instant'}))
  await stable(page)
}
async function reveal(page: Page, locator: Locator) {
  await expect(locator).toHaveCount(1)
  await expect(locator).toBeVisible()
  await locator.evaluate(el => el.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'}))
  await stable(page)
}
async function regionMetrics(locator: Locator) {
  return locator.evaluate(el=>{const r=el.getBoundingClientRect(), style=getComputedStyle(el);return {tag:el.tagName,left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,clientWidth:el.clientWidth,scrollWidth:el.scrollWidth,clientHeight:el.clientHeight,scrollHeight:el.scrollHeight,viewportWidth:document.documentElement.clientWidth,viewportHeight:innerHeight,overflowX:style.overflowX,overflowY:style.overflowY,whiteSpace:style.whiteSpace,overflowWrap:style.overflowWrap}})
}
async function measure(page: Page, size: DynamicViewport, controls: DynamicControl[]) {
  const documentMetrics = await page.evaluate(() => {
    const root=document.documentElement, body=document.body, r=document.querySelector('main')!.getBoundingClientRect()
    const fontFaces: {family:string;status:FontFaceLoadStatus}[]=[]
    document.fonts.forEach(f=>{fontFaces.push({family:f.family,status:f.status})})
    return {width:innerWidth,height:innerHeight,clientWidth:root.clientWidth,scrollWidth:Math.max(root.scrollWidth,body.scrollWidth),scrollHeight:root.scrollHeight,
      mainLeft:r.left,mainRight:r.right,mainWidth:r.width,devicePixelRatio,fontStack:getComputedStyle(body).fontFamily,fontFaces,
      sidebarVisible:getComputedStyle(document.querySelector('.sidebar')!).display!=='none',bottomNavVisible:getComputedStyle(document.querySelector('.mobile-bottom-nav')!).display!=='none'}
  })
  const issues:string[]=[]
  if(documentMetrics.width!==size.width||documentMetrics.height!==size.height) issues.push('viewport divergente')
  if(documentMetrics.scrollWidth>documentMetrics.clientWidth+1) issues.push('overflow horizontal do documento')
  if(documentMetrics.mainLeft< -1||documentMetrics.mainRight>documentMetrics.clientWidth+1||documentMetrics.mainWidth<=0) issues.push('main fora dos limites')
  if(documentMetrics.sidebarVisible!==(size.width>760)||documentMetrics.bottomNavVisible!==(size.width<=760)) issues.push('breakpoint de navegação divergente')
  const measured=[]
  for(const c of controls) {
    if(await c.locator.count()!==1||!(await c.locator.isVisible())) {issues.push(`${c.name}: ausente, ambíguo ou invisível`);continue}
    const disabled=await c.locator.isDisabled()
    if(disabled!==Boolean(c.disabled)) issues.push(`${c.name}: disabled divergente`)
    await reveal(page,c.locator)
    const rect=await c.locator.evaluate(el=>{
      const r=el.getBoundingClientRect(),hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2)
      const label=el.closest('label'), lr=label?.getBoundingClientRect()
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,clientWidth:document.documentElement.clientWidth,viewportHeight:innerHeight,
        hit:hit!==null&&(hit===el||el.contains(hit)),hitTag:hit?.tagName??null, labelWidth:lr?.width??null,labelHeight:lr?.height??null}
    })
    measured.push({name:c.name,disabled,...rect})
    if(rect.width<=0||rect.height<=0||rect.left< -1||rect.right>rect.clientWidth+1||rect.top< -1||rect.bottom>rect.viewportHeight+1) issues.push(`${c.name}: corte após rolagem`)
    if(!disabled&&!rect.hit) issues.push(`${c.name}: centro obstruído`)
  }
  await top(page)
  return {viewport:size,document:documentMetrics,controls:measured,issues}
}
export async function focusRecord(page: Page) {
  return page.evaluate(()=>{const e=document.activeElement;return {tag:e?.tagName??null,text:e?.textContent?.trim().slice(0,160)??null,label:e?.getAttribute('aria-label')??null,inDialog:!!e?.closest('dialog[open]')}})
}
export function dynamicEvidence(page: Page, info: TestInfo, id: string, group: string, size: DynamicViewport) {
  const pageErrors:string[]=[]
  page.on('pageerror',e=>pageErrors.push(e.message))
  const checkpoints: {name:string;second:'full'|'region';geometry:Awaited<ReturnType<typeof measure>>;database:{schedules:number;versions:number;drafts:number;customTemplates:number};focus:Awaited<ReturnType<typeof focusRecord>>;region:Awaited<ReturnType<typeof regionMetrics>>|null}[]=[]
  const focusEvents:{name:string;active:Awaited<ReturnType<typeof focusRecord>>}[]=[]
  const saveReport=async()=>{
    const report={id,group,primaryViewport:size,checkpoints,focusEvents,pageErrors,preparation:'UI desktop; operações dos checkpoints no viewport-alvo; relógio real; contexto descartável; fontes externas bloqueadas; sem baseline'}
    const file=info.outputPath(`${id}-dynamic.json`)
    await writeFile(file,JSON.stringify(report,null,2)+'\n','utf8')
    return file
  }
  return {
    async focus(name:string){focusEvents.push({name,active:await focusRecord(page)});await saveReport()},
    async capture(name:string, controls:DynamicControl[], anchor?:Locator){
      await top(page)
      const focus=await focusRecord(page)
      const shot=async(suffix:string,fullPage=false)=>{
        const file=info.outputPath(`${id}-${name}-${suffix}.png`)
        await page.screenshot({path:file,fullPage,animations:'disabled',caret:'hide',scale:'css'})
        await info.attach(`${id}-${name}-${suffix}`,{path:file,contentType:'image/png'})
      }
      await shot('viewport')
      let region:Awaited<ReturnType<typeof regionMetrics>>|null=null
      if(anchor) {await reveal(page,anchor);region=await regionMetrics(anchor);await shot('region')} else await shot('full',true)
      const geometry=await measure(page,size,controls)
      if(region&&(region.width<=0||region.height<=0||region.left< -1||region.right>region.viewportWidth+1||region.bottom<=0||region.top>=region.viewportHeight))geometry.issues.push('região capturada fora dos limites ou invisível')
      if(region?.tag==='PRE'&&region.scrollWidth>region.clientWidth+1&&!['auto','scroll'].includes(region.overflowX))geometry.issues.push('prévia com overflow horizontal não rolável')
      const db=await readDatabase(page)
      checkpoints.push({name,second:anchor?'region':'full',geometry,database:{schedules:db.schedules.length,versions:db.versions.length,drafts:db.drafts.length,customTemplates:db.customTemplates.length},focus,region})
      await saveReport()
      expect(geometry.issues,`${id} ${name}: geometria`).toEqual([])
      expect(pageErrors).toEqual([])
    },
    async finish(){
      const file=await saveReport()
      await info.attach(`${id}-dynamic`,{path:file,contentType:'application/json'})
      console.log(`${id} DYNAMIC-GEOMETRY ${JSON.stringify({group,checkpoints:checkpoints.map(c=>({name:c.name,controls:c.geometry.controls.length,overflow:c.geometry.document.scrollWidth-c.geometry.document.clientWidth,issues:c.geometry.issues,database:c.database})),pageErrors})}`)
      expect(checkpoints).toHaveLength(3)
      expect(pageErrors).toEqual([])
    }
  }
}
