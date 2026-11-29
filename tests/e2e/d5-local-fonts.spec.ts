import { writeFile } from 'node:fs/promises'
import { expect, test } from './fixtures.ts'
import { openVisualPage, visualPages, visualViewports } from './helpers/visual.ts'

// 027-D5D: Chromium com rede localhost-only, confirmar glifos self-hosted no CDP.
for (const size of visualViewports) {
  test(`D5D fontes locais ${size.width}x${size.height}`, async ({ page }, info) => {
    test.setTimeout(120_000)
    const pageErrors: string[] = []
    page.on('pageerror', error => pageErrors.push(error.message))
    const externalRequests: string[] = []
    page.on('request', req => { if (new URL(req.url()).origin !== 'http://127.0.0.1:5196') externalRequests.push(req.url()) })
    await openVisualPage(page, visualPages[0], size)
    const faces = await page.evaluate(async () => {
      await document.fonts.load('400 16px "Inter Variable"')
      await document.fonts.load('400 20px "Anton"')
      await document.fonts.ready
      const faces: Array<{ family: string; status: string; weight: string }> = []
      document.fonts.forEach(f => { faces.push({ family: f.family, status: f.status, weight: f.weight }) })
      return faces
    })
    const brandSelector = '.cr11-brand-type strong'
    const heroSelector = '#cr10-hero-title'
    const legacyBrandSelector = size.width <= 760 ? '.mobile-brand span' : '.brand-copy strong'
    await expect(page.locator(brandSelector)).toBeVisible()
    const cdp = await page.context().newCDPSession(page)
    const real: Array<{ selector: string; fonts: Array<{
      familyName: string; postScriptName: string; isCustomFont: boolean; glyphCount: number
    }> }> = []
    try {
      await cdp.send('DOM.enable')
      await cdp.send('CSS.enable')
      const { root } = await cdp.send('DOM.getDocument', { depth: 1 })
      for (const selector of [heroSelector, brandSelector]) {
        const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector })
        const fonts = nodeId ? (await cdp.send('CSS.getPlatformFontsForNode', { nodeId })).fonts : []
        real.push({ selector, fonts: fonts.map(f => ({
          familyName: f.familyName, postScriptName: f.postScriptName,
          isCustomFont: f.isCustomFont, glyphCount: f.glyphCount,
        })) })
      }
      // Anton permanece no bundle para o modo legado. Verificar os glifos
      // nessa experiência explícita, sem substituir a auditoria da V11.
      await page.goto('/?cr-stage=legacy')
      await expect(page.locator(legacyBrandSelector)).toBeVisible()
      await page.evaluate(() => document.fonts.ready)
      const legacyRoot = (await cdp.send('DOM.getDocument', { depth: 1 })).root
      const legacyId = (await cdp.send('DOM.querySelector', { nodeId: legacyRoot.nodeId, selector: legacyBrandSelector })).nodeId
      const legacyFonts = legacyId ? (await cdp.send('CSS.getPlatformFontsForNode', { nodeId: legacyId })).fonts : []
      real.push({ selector: legacyBrandSelector, fonts: legacyFonts.map(f => ({ familyName: f.familyName, postScriptName: f.postScriptName, isCustomFont: f.isCustomFont, glyphCount: f.glyphCount })) })
    } finally {
      await cdp.detach()
    }
    const h1 = real.find(r => r.selector === heroSelector)
    const brand = real.find(r => r.selector === brandSelector)
    const inter = h1?.fonts.some(f => f.isCustomFont && /Inter/i.test(f.familyName + ' ' + f.postScriptName) && f.glyphCount > 0)
    const interBrand = brand?.fonts.some(f => f.isCustomFont && /Inter/i.test(f.familyName + ' ' + f.postScriptName) && f.glyphCount > 0)
    const anton = real.find(r => r.selector === legacyBrandSelector)?.fonts.some(f => f.isCustomFont && /Anton/i.test(f.familyName + ' ' + f.postScriptName) && f.glyphCount > 0)
    const report = { stage: '027-D5D', viewport: size, faces, real,
      pageErrors, externalRequests, inter, interBrand, anton }
    const path = info.outputPath('d5d-fonts.json')
    await writeFile(path, JSON.stringify(report, null, 2) + '\n', 'utf8')
    await info.attach('d5d-fonts', { path, contentType: 'application/json' })
    console.log(`D5D FONTES ${size.width}: h1=${h1?.fonts.map(f => f.familyName).join(',')}; marca=${brand?.fonts.map(f => f.familyName).join(',')}; externas=${externalRequests.length}`)
    expect(pageErrors).toEqual([])
    expect(externalRequests).toEqual([])
    expect(faces.some(f => f.status === 'loaded' && /Inter Variable/.test(f.family)), 'Inter local nao carregou').toBe(true)
    expect(faces.some(f => f.status === 'loaded' && /Anton/.test(f.family)), 'Anton local nao carregou').toBe(true)
    expect(inter, 'Titulo principal nao usa Inter customizada').toBe(true)
    expect(interBrand, 'Marca V11 nao usa Inter customizada').toBe(true)
    expect(anton, 'Marca legacy nao usa Anton customizada').toBe(true)
  })
}
