import { writeFile } from 'node:fs/promises'
import type { Locator, Page, TestInfo } from '@playwright/test'
import { expect } from '../fixtures.ts'
import { home, navigate, waitSaved } from './app.ts'
import { readDatabase } from './storage.ts'

export const visualPages = [
  { label: 'Início', title: 'Visão geral', slug: 'home' },
  { label: 'Criar cronograma', title: 'Criar cronograma', slug: 'create' },
  { label: 'Meus modelos', title: 'Meus modelos', slug: 'templates' },
  { label: 'Meus cronogramas', title: 'Meus cronogramas', slug: 'schedules' },
  { label: 'Lixeira', title: 'Lixeira', slug: 'trash' },
  { label: 'Configurações e backup', title: 'Configurações e backup', slug: 'settings' },
] as const
export const visualViewports = [
  { width: 1440, height: 900 }, { width: 768, height: 1024 }, { width: 390, height: 844 },
] as const
export type VisualPage = typeof visualPages[number]
type Viewport = { width: number; height: number }
type Control = { name: string; locator: Locator; disabled?: boolean }
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
const button = (scope: Locator, name: string | RegExp) => scope.getByRole('button', { name, exact: typeof name === 'string' })
const main = (page: Page) => page.getByRole('main')

export async function openVisualPage(page: Page, target: VisualPage, size: Viewport) {
  await page.setViewportSize(size)
  // Fixed Date only; autosave timers keep running. No change to existing E2E.
  await page.clock.setFixedTime(new Date('2026-11-18T15:00:00-03:00'))
  await home(page)
  if (target.slug !== 'home') {
    if (size.width > 760) await navigate(page, target.label)
    else {
      await page.getByRole('button', { name: 'Abrir menu', exact: true }).click()
      const menu = page.getByRole('navigation', { name: 'Menu móvel', exact: true })
      await expect(menu.getByRole('button')).toHaveCount(6)
      await button(menu, target.label).click()
      await expect(menu).toHaveCount(0)
    }
  }
  await expect(page.getByRole('heading', { level: 1, name: target.title, exact: true })).toBeVisible()
  if (target.slug === 'home') {
    await expect(main(page).getByText('Nenhum cronograma para mostrar', { exact: true })).toBeVisible()
    await expect(main(page).locator('.stat-value')).toHaveText(['0', '2'])
  } else if (target.slug === 'create') {
    // Explicitly choose the visual catalogue without selecting a model.
    await waitSaved(page)
    await button(main(page), 'Editor visual').click()
    await expect(button(main(page), 'Editor visual')).toHaveAttribute('aria-pressed', 'true')
    await waitSaved(page)
    await expect(heading(page, 'Modelos oficiais')).toBeVisible()
    await expect(main(page).getByText('Escolha um modelo para começar', { exact: true })).toBeVisible()
    await expect(main(page).locator('.template-card')).toHaveCount(2)
  } else if (target.slug === 'templates') {
    await expect(main(page).getByText('Nenhum modelo personalizado.', { exact: true })).toBeVisible()
    await expect(heading(page, 'Culto de sábado')).toBeVisible()
    await expect(heading(page, 'Culto de domingo')).toBeVisible()
  } else if (target.slug === 'schedules') {
    await expect(heading(page, 'Seu histórico começa aqui')).toBeVisible()
    await expect(main(page).getByText('0 de 0 registros', { exact: true })).toBeVisible()
  } else if (target.slug === 'trash') {
    await expect(heading(page, 'Nenhum cronograma excluído')).toBeVisible()
    await expect(heading(page, 'Nenhuma versão excluída')).toBeVisible()
    await expect(button(main(page), 'Excluir selecionados definitivamente')).toBeDisabled()
  } else {
    for (const title of ['Privacidade e armazenamento', 'Exportação e backup', 'Proteção dos backups']) {
      await expect(heading(page, title)).toBeVisible()
    }
    await expect(main(page).getByText('EM DESENVOLVIMENTO', { exact: true })).toBeVisible()
  }
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(0)
  expect(state.versions).toHaveLength(0)
  expect(state.customTemplates).toHaveLength(0)
}

function essentialControls(page: Page, target: VisualPage, width: number): Control[] {
  const area = main(page)
  const controls: Control[] = []
  const add = (name: string, locator: Locator, disabled = false) => controls.push({ name, locator, disabled })
  if (width <= 760) {
    add('menu móvel', page.getByRole('button', { name: 'Abrir menu', exact: true }))
    const quick = page.getByRole('navigation', { name: 'Navegação rápida', exact: true })
    for (const name of ['Início', 'Criar', 'Modelos', 'Cronogramas']) add(`atalho ${name}`, button(quick, name))
  } else {
    const nav = page.getByRole('navigation', { name: 'Navegação principal', exact: true })
    for (const item of visualPages) add(`menu ${item.label}`, button(nav, item.label))
  }
  if (target.slug !== 'create') add('novo cronograma', button(area, 'Novo cronograma'))
  if (target.slug === 'home') {
    add('começar', button(area, 'Começar cronograma'))
    add('atalho criar', button(area, /^Criar cronograma Escolha/))
    add('atalho modelos', button(area, /^Conhecer os modelos Veja/))
    add('atalho histórico', button(area, /^Meus cronogramas Acesse/))
    add('abrir histórico', button(area, 'Abrir histórico'))
  } else if (target.slug === 'create') {
    for (const name of ['Editor visual', 'Texto livre', 'Novo cronograma independente', 'Listar rascunhos', 'Exportar rascunho de emergência']) add(name, button(area, name))
    for (const model of ['Culto de sábado','Culto de domingo']) {
      const card = area.getByRole('article').filter({ has: heading(page, model) })
      add(`selecionar ${model}`, button(card, 'Selecionar modelo'))
    }
    add('copiar sem prévia', button(area, 'Copiar para WhatsApp'), true)
    add('salvar sem prévia', button(area, 'Salvar nova versão'), true)
  } else if (target.slug === 'templates') {
    add('novo modelo', button(area, '+ Novo modelo'))
    for (const model of ['Culto de sábado','Culto de domingo']) {
      const section = area.locator('.managed-template-list section').filter({ has: heading(page, model) })
      for (const name of ['Utilizar','Duplicar']) add(`${name} ${model}`, button(section, name))
    }
  } else if (target.slug === 'schedules') {
    add('busca', area.getByRole('searchbox', { name: 'Buscar cronogramas', exact: true }))
    add('filtro', area.getByRole('combobox', { name: 'Modelo da última versão ativa', exact: true }))
    add('atualizar', button(area, 'Atualizar cronogramas'))
    add('criar no vazio', button(area, 'Criar cronograma'))
  } else if (target.slug === 'trash') {
    add('atualizar', button(area, 'Atualizar lixeira'))
    for (const name of ['Selecionar itens manualmente','Todos os cronogramas excluídos','Todas as versões excluídas individualmente','Tudo da lixeira']) {
      add(name, area.getByRole('radio', { name, exact: true }))
    }
    add('excluir sem seleção', button(area, 'Excluir selecionados definitivamente'), true)
  }
  return controls
}

async function stable(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
}
async function top(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }))
  await stable(page)
}

async function measure(page: Page, target: VisualPage, size: Viewport) {
  await page.setViewportSize(size)
  await top(page)
  const documentMetrics = await page.evaluate(() => {
    const root = document.documentElement
    const body = document.body
    const r = document.querySelector('main')!.getBoundingClientRect()
    const style = getComputedStyle(body)
    const fontFaces: { family: string; status: FontFaceLoadStatus }[] = []
    document.fonts.forEach(f => { fontFaces.push({ family: f.family, status: f.status }) })
    return { width: innerWidth, height: innerHeight, clientWidth: root.clientWidth,
      scrollWidth: Math.max(root.scrollWidth, body.scrollWidth), scrollHeight: root.scrollHeight,
      mainLeft: r.left, mainRight: r.right, mainWidth: r.width, devicePixelRatio,
      fontStack: style.fontFamily, brandFontStack: getComputedStyle(document.querySelector('.brand-copy strong')!).fontFamily,
      fontFaces,
      sidebarVisible: getComputedStyle(document.querySelector('.sidebar')!).display !== 'none',
      bottomNavVisible: getComputedStyle(document.querySelector('.mobile-bottom-nav')!).display !== 'none',
      colorScheme: getComputedStyle(root).colorScheme }
  })
  const controls = []
  const issues: string[] = []
  const note = (message: string) => issues.push(`${size.width}x${size.height}: ${message}`)
  if (documentMetrics.width !== size.width || documentMetrics.height !== size.height) note('viewport divergente')
  if (documentMetrics.scrollWidth > documentMetrics.clientWidth + 1) note(`overflow horizontal ${documentMetrics.scrollWidth-documentMetrics.clientWidth}px`)
  if (documentMetrics.mainLeft < -1 || documentMetrics.mainRight > documentMetrics.clientWidth + 1 || documentMetrics.mainWidth <= 0) note('main fora dos limites horizontais')
  if (documentMetrics.sidebarVisible !== (size.width > 760) || documentMetrics.bottomNavVisible !== (size.width <= 760)) note('navegação incompatível com breakpoint')
  // Mobile access to all six pages, including those absent from the quick nav.
  if (size.width <= 760) {
    const menuToggle = page.getByRole('button', { name: 'Abrir menu', exact: true })
    await menuToggle.click()
    const menu = page.getByRole('navigation', { name: 'Menu móvel', exact: true })
    await expect(menu.getByRole('button')).toHaveCount(6)
    for (const item of visualPages) await expect(button(menu,item.label)).toBeVisible()
    await page.getByRole('button', { name: 'Fechar menu', exact: true }).click()
    await expect(menu).toHaveCount(0)
  }
  for (const control of essentialControls(page,target,size.width)) {
    const count = await control.locator.count()
    if (count !== 1) { note(`${control.name}: ${count} controles`); continue }
    if (!(await control.locator.isVisible())) { note(`${control.name}: não visível`); continue }
    const disabled = await control.locator.isDisabled()
    if (disabled !== Boolean(control.disabled)) note(`${control.name}: estado disabled inesperado`)
    await control.locator.evaluate(el => el.scrollIntoView({ block:'center', inline:'nearest', behavior:'instant' }))
    await stable(page)
    const rect = await control.locator.evaluate(el => {
      const r = el.getBoundingClientRect()
      const x = r.left+r.width/2, y = r.top+r.height/2
      const hit = document.elementFromPoint(x,y)
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
        clientWidth:document.documentElement.clientWidth, viewportHeight:innerHeight,
        hit:hit !== null && (hit === el || el.contains(hit)), hitTag:hit?.tagName ?? null,
        hitClass:hit?.getAttribute('class') ?? null}
    })
    controls.push({name:control.name,disabled,...rect})
    if (rect.width <= 0 || rect.height <= 0 || rect.left < -1 || rect.right > rect.clientWidth + 1 || rect.top < -1 || rect.bottom > rect.viewportHeight + 1) note(`${control.name}: controle cortado após rolagem`)
    if (!disabled && !rect.hit) note(`${control.name}: centro obstruído (${rect.hitTag ?? 'fora da tela'})`)
  }
  await top(page)
  return {viewport:size,document:documentMetrics,controls,issues}
}

export async function captureVisualBase(page: Page, info: TestInfo, id: string, target: VisualPage, size: Viewport) {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await openVisualPage(page,target,size)
  await top(page)
  const viewportFile = info.outputPath(`${id}-viewport.png`)
  const fullFile = info.outputPath(`${id}-full.png`)
  await page.screenshot({path:viewportFile,animations:'disabled',caret:'hide',scale:'css'})
  await info.attach(`${id}-viewport`, {path:viewportFile,contentType:'image/png'})
  await page.screenshot({path:fullFile,fullPage:true,animations:'disabled',caret:'hide',scale:'css'})
  await info.attach(`${id}-full`, {path:fullFile,contentType:'image/png'})
  const checks = [await measure(page,target,size)]
  // Complementary geometry in each mobile case, without creating reference screenshots.
  if (size.width === 390) for (const width of [760,761,320]) checks.push(await measure(page,target,{width,height:844}))
  await page.setViewportSize(size)
  await top(page)
  const state = await readDatabase(page)
  const report = {id,page:target.slug,primaryViewport:size,checks,pageErrors,
    database:{schedules:state.schedules.length,versions:state.versions.length,customTemplates:state.customTemplates.length},
    fonts:'External requests blocked; computed stacks and face status recorded, actual fallback glyph font not inferred.',
    capture:'Candidate evidence only, no baseline; fixed Date, real timers, CSS pixel scale.'}
  const reportFile = info.outputPath(`${id}-geometry.json`)
  await writeFile(reportFile,JSON.stringify(report,null,2)+'\n','utf8')
  await info.attach(`${id}-geometry`,{path:reportFile,contentType:'application/json'})
  console.log(`${id} VISUAL-GEOMETRY ${JSON.stringify({page:target.slug,viewports:checks.map(c=>({width:c.viewport.width,height:c.viewport.height,overflow:c.document.scrollWidth-c.document.clientWidth,controls:c.controls.length,issues:c.issues})),pageErrors})}`)
  expect(report.database).toEqual({schedules:0,versions:0,customTemplates:0})
  expect(pageErrors).toEqual([])
  expect(checks.flatMap(c=>c.issues),'Geometria e alcance dos controles').toEqual([])
}
