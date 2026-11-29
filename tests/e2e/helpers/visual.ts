import { writeFile } from 'node:fs/promises'
import type { Locator, Page, TestInfo } from '@playwright/test'
import { expect } from '../fixtures.ts'
import { home, navigate, expectDestination, waitSaved, primaryNavigation, destinationButton } from './app.ts'
import { readDatabase } from './storage.ts'

export const visualPages = [
  { label: 'Início', title: 'O tempo encontra o som.', slug: 'home' },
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
type Control = { name: string; locator: Locator; disabled?: boolean; chapter?: 1 | 4 }
const heading = (page: Page, name: string) => page.getByRole('heading', { name, exact: true })
const button = (scope: Locator, name: string | RegExp) => scope.getByRole('button', { name, exact: typeof name === 'string' })
const main = (page: Page) => page.getByRole('main')

export async function openVisualPage(page: Page, target: VisualPage, size: Viewport) {
  await page.setViewportSize(size)
  // Fixed Date only; autosave timers keep running. No change to existing E2E.
  await page.clock.setFixedTime(new Date('2026-11-18T15:00:00-03:00'))
  await home(page)
  if (target.slug !== 'home') await navigate(page, target.label)
  await expectDestination(page, target.label)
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
    await expect(main(page).getByText('Backup protegido por senha', { exact: true })).toBeVisible()
  }
  const state = await readDatabase(page)
  expect(state.schedules).toHaveLength(0)
  expect(state.versions).toHaveLength(0)
  expect(state.customTemplates).toHaveLength(0)
}

function essentialControls(page: Page, target: VisualPage, width: number): Control[] {
  const area = main(page)
  const controls: Control[] = []
  const add = (name: string, locator: Locator, disabled = false, chapter?: 1 | 4) => controls.push({ name, locator, disabled, chapter })
  const nav = primaryNavigation(page)
  add('marca / início', nav.getByRole('button', { name: 'CRONOSSOM SONOPLASTIA — ir para o início', exact: true }))
  for (const item of visualPages) add(`menu ${item.label}`, destinationButton(page, item.label))
  add('tema', nav.getByRole('combobox', { name: 'Tema da interface', exact: true }))
  if (width > 920) add('rolagem suave', nav.getByRole('button', { name: 'Rolagem suave', exact: true }))
  if (target.slug === 'templates' || target.slug === 'schedules') add('novo cronograma', button(area, 'Novo cronograma'))
  if (target.slug === 'home') {
    const intro = area.locator('.cr10-chapter--one')
    add('criar na hero', button(intro, 'Criar cronograma'), false, 1)
    add('histórico na hero', button(intro, 'Meus cronogramas'), false, 1)
    add('explorar experiência', button(area, 'Explorar a experiência'), false, 1)
    add('ir ao espaço de trabalho', button(area, 'Ir ao espaço de trabalho'), false, 1)
    add('modelos no capítulo quatro', button(area.locator('.cr10-chapter--four'), 'Explorar modelos'), false, 4)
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
  } else if (target.slug === 'settings') {
    add('exportar JSON', button(area, 'Exportar backup JSON'))
    add('senha protegida', area.getByLabel('Senha do backup criptografado', { exact: true }))
    add('confirmar senha', area.getByLabel('Confirmar senha do backup criptografado', { exact: true }))
    add('exportar criptografado sem senha', button(area, 'Exportar backup criptografado'), true)
  }
  return controls
}

async function stable(page: Page) {
  await page.evaluate(async () => {
    await document.fonts.ready
    await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))
  })
}
export async function seekHomeChapter(page: Page, chapter: 1 | 4) {
  const story = page.locator('.cr11-story')
  const p = chapter === 1 ? 0 : .90
  const y = await story.evaluate((el, progress) => {
    const rect = el.getBoundingClientRect()
    const y = Math.round(rect.top + window.scrollY + Math.max(0, rect.height - innerHeight) * progress)
    window.scrollTo({ top: y, left: 0, behavior: 'instant' })
    return y
  }, p)
  await expect.poll(() => page.evaluate(y => Math.abs(scrollY - y), y)).toBeLessThanOrEqual(2)
  await expect(story).toHaveAttribute('data-chapter', String(chapter))
  await expect.poll(() => story.evaluate((el, p) => Math.abs(Number((el as HTMLElement).style.getPropertyValue('--cr10-p')) - p), p)).toBeLessThanOrEqual(.002)
  await expect(story).toHaveAttribute('data-animating', 'false')
  await stable(page)
}
export async function topGeometry(page: Page) {
  await page.evaluate(() => window.scrollTo({ top: 0, left: 0, behavior: 'instant' }))
  if (await page.locator('.cr11-story[data-motion="full"]').count()) await seekHomeChapter(page, 1)
  await expect(page.locator('.cr11-nav')).not.toHaveClass(/cr18-nav-arrival/)
  await stable(page)
}
export async function revealGeometryControl(page: Page, locator: Locator) {
  await locator.evaluate(el => {
    const strip = el.closest<HTMLElement>('.cr11-links')
    const rect = el.getBoundingClientRect()
    // showModal() coloca o diálogo na top layer; não rolar a seção atrás dele.
    const modal = el.closest('dialog:modal')
    if (modal) {
      if (el !== modal) el.scrollIntoView({ block:'nearest', inline:'nearest', behavior:'instant' })
    } else if (strip) {
      const bounds = strip.getBoundingClientRect()
      strip.scrollTo({ left: strip.scrollLeft + rect.left + rect.width / 2 - bounds.left - bounds.width / 2, behavior: 'instant' })
    } else if (rect.top < 0 || rect.bottom > innerHeight || rect.left < 0 || rect.right > innerWidth || !el.closest('.cr11-story')) {
      el.scrollIntoView({ block:'center', inline:'nearest', behavior:'instant' })
    }
  })
  await stable(page)
  // Esperar o estado visual natural das seções, sem alterar classes nem CSS.
  await expect.poll(() => locator.evaluate(el => {
    const modal = el.closest('dialog:modal')
    const revealed = (node: Element) => {
      const style = getComputedStyle(node)
      return Number(style.opacity) >= .999 && style.filter === 'none'
    }
    // Na top layer, opacity/filter dos ancestrais externos ao modal não o afetam.
    // Ainda exigir a revelação do próprio diálogo e das seções internas.
    if (modal && !revealed(modal)) return false
    for (let node: Element | null = el; node; node = node.parentElement) {
      if (node.matches('.cr11-observed') && !revealed(node)) return false
      if (node === modal) break
    }
    return true
  })).toBe(true)
}
export function navigationMetrics() {
  const nav = document.querySelector('.cr11-nav-bar')
  const shell = document.querySelector('.cr11-nav')
  const strip = document.querySelector('.cr11-links')
  const visible = (selector: string) => Array.from(document.querySelectorAll(selector)).some(el => {
    const r = el.getBoundingClientRect(), css = getComputedStyle(el)
    return r.width > 0 && r.height > 0 && css.display !== 'none' && css.visibility !== 'hidden'
  })
  const r = nav?.getBoundingClientRect(), sr = strip?.getBoundingClientRect()
  return { count: document.querySelectorAll('.cr11-nav-bar').length,
    visible: visible('.cr11-nav-bar'), fixed: shell ? getComputedStyle(shell).position === 'fixed' : false,
    left: r?.left ?? -1, right: r?.right ?? -1, top: r?.top ?? -1, bottom: r?.bottom ?? -1,
    destinations: strip?.querySelectorAll('button').length ?? 0,
    stripWidth: sr?.width ?? 0, stripScrollWidth: strip?.scrollWidth ?? 0,
    stripOverflow: strip ? getComputedStyle(strip).overflowX : '',
    sidebarVisible: visible('.sidebar'), bottomNavVisible: visible('.mobile-bottom-nav') }
}

async function measure(page: Page, target: VisualPage, size: Viewport) {
  await page.setViewportSize(size)
  await topGeometry(page)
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
      fontStack: style.fontFamily, brandFontStack: getComputedStyle(document.querySelector('.cr11-brand-type strong')!).fontFamily,
      fontFaces,
      colorScheme: getComputedStyle(root).colorScheme }
  })
  const navigation = await page.evaluate(navigationMetrics)
  const controls = []
  const issues: string[] = []
  const note = (message: string) => issues.push(`${size.width}x${size.height}: ${message}`)
  if (documentMetrics.width !== size.width || documentMetrics.height !== size.height) note('viewport divergente')
  if (documentMetrics.scrollWidth > documentMetrics.clientWidth + 1) note(`overflow horizontal ${documentMetrics.scrollWidth-documentMetrics.clientWidth}px`)
  if (documentMetrics.mainLeft < -1 || documentMetrics.mainRight > documentMetrics.clientWidth + 1 || documentMetrics.mainWidth <= 0) note('main fora dos limites horizontais')
  if (navigation.count !== 1 || !navigation.visible || !navigation.fixed || navigation.destinations !== 6 || navigation.sidebarVisible || navigation.bottomNavVisible ||
      navigation.left < -1 || navigation.right > size.width + 1 || navigation.top < -1 || navigation.bottom > size.height + 1 || navigation.stripWidth <= 0 ||
      (navigation.stripScrollWidth > navigation.stripWidth + 2 && !['auto','scroll'].includes(navigation.stripOverflow))) note('navegação V11 fora do contrato')
  if (['home','trash','settings'].includes(target.slug) && await main(page).locator('.page-heading .heading-action').isVisible()) note('ação de criação legada exposta indevidamente')
  for (const control of essentialControls(page,target,size.width)) {
    if (control.chapter) await seekHomeChapter(page, control.chapter)
    const count = await control.locator.count()
    if (count !== 1) { note(`${control.name}: ${count} controles`); continue }
    if (!(await control.locator.isVisible())) { note(`${control.name}: não visível`); continue }
    const disabled = await control.locator.isDisabled()
    if (disabled !== Boolean(control.disabled)) note(`${control.name}: estado disabled inesperado`)
    await revealGeometryControl(page, control.locator)
    const rect = await control.locator.evaluate(el => {
      const r = el.getBoundingClientRect()
      const x = r.left+r.width/2, y = r.top+r.height/2
      const hit = document.elementFromPoint(x,y)
      const strip = el.closest('.cr11-links')?.getBoundingClientRect()
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height,
        stripLeft:strip?.left??null,stripRight:strip?.right??null,
        clientWidth:document.documentElement.clientWidth, viewportHeight:innerHeight,
        hit:hit !== null && (hit === el || el.contains(hit)), hitTag:hit?.tagName ?? null,
        hitClass:hit?.getAttribute('class') ?? null}
    })
    controls.push({name:control.name,disabled,...rect})
    if (rect.width <= 0 || rect.height <= 0 || rect.left < -1 || rect.right > rect.clientWidth + 1 || rect.top < -1 || rect.bottom > rect.viewportHeight + 1) note(`${control.name}: controle cortado após rolagem`)
    if (rect.stripLeft !== null && rect.stripRight !== null && (rect.left < rect.stripLeft - 1 || rect.right > rect.stripRight + 1)) note(`${control.name}: corte na faixa horizontal`)
    if (!disabled && !rect.hit) note(`${control.name}: centro obstruído (${rect.hitTag ?? 'fora da tela'})`)
  }
  await topGeometry(page)
  return {viewport:size,document:documentMetrics,navigation,controls,issues}
}

export async function captureVisualBase(page: Page, info: TestInfo, id: string, target: VisualPage, size: Viewport) {
  const pageErrors: string[] = []
  page.on('pageerror', error => pageErrors.push(error.message))
  await openVisualPage(page,target,size)
  await topGeometry(page)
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
  await topGeometry(page)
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
