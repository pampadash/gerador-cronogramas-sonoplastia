import { writeFile } from 'node:fs/promises'
import { expect, test } from './fixtures.ts'
import { openVisualPage, visualPages, topGeometry } from './helpers/visual.ts'

// 027-D5C: auditoria complementar nao destrutiva, sem atualizar snapshots D5.
// Usar Chromium porque a leitura da fonte real requer Chrome DevTools Protocol.
const mobile = { width: 390, height: 844 } as const
const sizes = [{ width: 1440, height: 900 }, { width: 768, height: 1024 }, mobile] as const

for (const target of visualPages) {
  test(`D5C scroll ${target.slug} 390x844`, async ({ page }, info) => {
    test.setTimeout(120_000)
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await openVisualPage(page, target, mobile)
    await topGeometry(page)
    const report = await page.evaluate(async () => {
      const main = document.querySelector('main')
      if (!main) throw new Error('Elemento main ausente')
      await document.fonts.ready
      const paint = () => new Promise<void>(resolve => {
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      })
      const controls = Array.from(main.querySelectorAll<HTMLElement>(
        'button, a, input, select, textarea, [role="button"], [role="link"]',
      ))
      const checked: Array<{kind: string; name: string; reachable: boolean; rect: object}> = []
      const skipped: Array<{kind: string; reason: string}> = []
      const blocked: Array<{kind: string; name: string; reason: string}> = []
      for (const control of controls) {
        const style = getComputedStyle(control)
        const initial = control.getBoundingClientRect()
        const kind = control.tagName.toLowerCase()
        if (style.display === 'none' || style.visibility === 'hidden' ||
            initial.width < 4 || initial.height < 4 ||
            control.closest('[hidden], [inert], [aria-hidden="true"]')) {
          skipped.push({ kind, reason: 'oculto ou sem area clicavel' })
          continue
        }
        if (control.matches(':disabled, [aria-disabled="true"]')) {
          skipped.push({ kind, reason: 'desabilitado' })
          continue
        }
        const name = (control.getAttribute('aria-label') || control.textContent ||
          control.getAttribute('placeholder') || control.getAttribute('value') || kind)
          .trim().replace(/\s+/g, ' ').slice(0, 100)
        if (!control.closest('.cr11-story') || initial.top < 0 || initial.bottom > innerHeight) control.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' })
        await paint()
        const r = control.getBoundingClientRect()
        const left = Math.max(0, r.left) + 1
        const right = Math.min(innerWidth, r.right) - 1
        const top = Math.max(0, r.top) + 1
        const bottom = Math.min(innerHeight, r.bottom) - 1
        let reachable = false
        if (right > left && bottom > top) {
          for (const x of [(left + right) / 2, left, right]) {
            for (const y of [(top + bottom) / 2, top, bottom]) {
              const hit = document.elementFromPoint(x, y)
              if (hit && (hit === control || control.contains(hit))) reachable = true
            }
          }
        }
        const item = {kind, name, reachable, rect: {
          x: Math.round(r.x), y: Math.round(r.y),
          width: Math.round(r.width), height: Math.round(r.height),
        }}
        checked.push(item)
        if (!reachable) blocked.push({kind, name, reason: 'sem ponto acionavel apos centralizar e rolar'})
      }
      window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' })
      await paint()
      const fixedNav = document.querySelector('.cr11-nav')
      const navRect = fixedNav?.getBoundingClientRect()
      return {
        url: location.pathname, viewport: { width: innerWidth, height: innerHeight },
        documentHeight: document.documentElement.scrollHeight,
        scrollYAtBottom: window.scrollY,
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        navigation: navRect ? {top: navRect.top, bottom: navRect.bottom, height: navRect.height} : null,
        checked, skipped, blocked,
      }
    })
    const path = info.outputPath('d5c-scroll.json')
    await writeFile(path, JSON.stringify({stage: '027-D5C', page: target.slug, report, pageErrors}, null, 2) + '\n', 'utf8')
    await info.attach('d5c-scroll', {path, contentType: 'application/json'})
    const capturePath = info.outputPath('d5c-bottom.png')
    await page.screenshot({path: capturePath, animations: 'disabled', caret: 'hide', scale: 'css'})
    await info.attach('d5c-bottom', {path: capturePath, contentType: 'image/png'})
    console.log(`D5C SCROLL ${target.slug}: ${report.checked.length} controles examinados; ${report.blocked.length} bloqueados; ${report.skipped.length} excluidos; erros ${pageErrors.length}`)
    expect(pageErrors).toEqual([])
    expect(report.viewport).toEqual(mobile)
    expect(report.checked.length, 'Deve haver ao menos um controle inspecionavel').toBeGreaterThan(0)
    expect(report.scrollWidth - report.clientWidth, 'Overflow horizontal inesperado').toBeLessThanOrEqual(1)
    expect(report.navigation, 'Navbar V11 presente ao fim do scroll').not.toBeNull()
    expect(report.navigation?.top).toBeGreaterThanOrEqual(0)
    expect(report.navigation?.bottom).toBeLessThanOrEqual(mobile.height + 1)
    expect(report.blocked, 'Controles sem ponto acionavel apos rolagem').toEqual([])
  })
}

for (const size of sizes) {
  test(`D5C fontes home ${size.width}x${size.height}`, async ({ page }, info) => {
    test.setTimeout(120_000)
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    await openVisualPage(page, visualPages[0], size)
    const computed = await page.evaluate(async () => {
      await document.fonts.ready
      const selectors = ['.cr11-brand-type strong', '#cr10-hero-title', '.cr10-chapter--one p', '.cr10-chapter--one button']
      const styles = selectors.map(selector => {
        const node = document.querySelector<HTMLElement>(selector)
        const style = node ? getComputedStyle(node) : null
        return {selector, exists: Boolean(node),
          fontFamily: style?.fontFamily ?? null,
          fontWeight: style?.fontWeight ?? null,
          fontSize: style?.fontSize ?? null}
      })
      const fontFaces: Array<{family: string; status: string}> = []
      document.fonts.forEach(face => fontFaces.push({family: face.family, status: face.status}))
      return {styles, fontFaces, locale: navigator.language}
    })
    const cdp = await page.context().newCDPSession(page)
    const actual: Array<{selector: string; fonts: Array<{
      familyName: string; postScriptName: string; isCustomFont: boolean; glyphCount: number
    }>}> = []
    try {
      await cdp.send('DOM.enable')
      await cdp.send('CSS.enable')
      const {root} = await cdp.send('DOM.getDocument', {depth: 1})
      for (const {selector} of computed.styles) {
        const {nodeId} = await cdp.send('DOM.querySelector', {nodeId: root.nodeId, selector})
        const fonts = nodeId ? (await cdp.send('CSS.getPlatformFontsForNode', {nodeId})).fonts : []
        actual.push({selector, fonts: fonts.map(font => ({
          familyName: font.familyName, postScriptName: font.postScriptName,
          isCustomFont: font.isCustomFont, glyphCount: font.glyphCount,
        }))})
      }
    } finally {
      await cdp.detach()
    }
    const path = info.outputPath('d5c-fonts.json')
    await writeFile(path, JSON.stringify({stage: '027-D5C', viewport: size, computed,
      actual, pageErrors, note: 'CDP informa fonte usada pelos glifos; computed style nao prova fonte efetiva.'}, null, 2) + '\n', 'utf8')
    await info.attach('d5c-fonts', {path, contentType: 'application/json'})
    const heading = actual.find(item => item.selector === '#cr10-hero-title')
    console.log(`D5C FONTES ${size.width}: h1 = ${heading?.fonts.map(f => f.familyName).join(', ') || 'sem dados'}; faces declaradas ${computed.fontFaces.length}`)
    expect(pageErrors).toEqual([])
    expect(computed.locale).toBe('pt-BR')
    expect(heading?.fonts.length, 'CDP nao informou fonte do titulo principal').toBeGreaterThan(0)
  })
}
