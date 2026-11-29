import { createHash } from 'node:crypto'
import { writeFile } from 'node:fs/promises'
import { expect, test } from './fixtures.ts'
import { openVisualPage, visualPages, visualViewports } from './helpers/visual.ts'

// 027-D5: baselines do Chromium Playwright 1.65.1 em Windows.
// 6 telas x 3 viewports; contextos locais descartaveis e rede bloqueada fora da origem.
// V11: baseline estatico, em modo reduzido REAL (sem sobrescrever CSS).
// A progressao da Hero e os movimentos completos permanecem nos specs V11.
const preview = process.env.CRONOSSOM_D5_PREVIEW === '1'
if (preview && process.env.CI) throw new Error('Preview D5 nao permitido em CI')
for (const target of visualPages) {
  for (const size of visualViewports) {
    test(`D5 visual ${target.slug} ${size.width}x${size.height}`, async ({ page }, info) => {
      test.setTimeout(120_000)
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
      await openVisualPage(page, target, size)
      if (target.slug === 'home') await expect(page.locator('.cr11-story')).toHaveAttribute('data-motion', 'reduced')
      await expect(page.locator('html')).not.toHaveAttribute('data-cr-motion', 'full')
      await expect(page.locator('html')).not.toHaveAttribute('data-cr11-route-motion', /native/)
      await page.evaluate(async () => {
        await document.fonts.ready
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        await new Promise<void>(resolve => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        })
      })
      expect(errors, 'Erros de JavaScript antes da captura').toEqual([])
      await expect.poll(() => page.locator('.cr11-layout .cr11-observed').evaluateAll(nodes => nodes.every(node => {
        const css = getComputedStyle(node)
        return Number(css.opacity) >= .999 && css.filter === 'none' && css.translate === 'none'
      })), { message: 'Secoes reveladas no modo reduzido' }).toBe(true)
      const snapshotName = `d5-v11-reduced-${target.slug}-${size.width}x${size.height}.png`
      if (preview) {
        // Captura de candidata, sem escrita no diretorio de snapshots.
        const options = { fullPage: true, animations: 'disabled' as const, caret: 'hide' as const, scale: 'css' as const }
        let previous = ''
        let candidate: Buffer = Buffer.alloc(0)
        await expect.poll(async () => {
          const image = await page.screenshot(options)
          const digest = createHash('sha256').update(image).digest('hex')
          const stable = digest === previous
          previous = digest
          candidate = image
          return stable
        }, { timeout: 30_000, message: 'Duas capturas candidatas consecutivas identicas' }).toBe(true)
        const candidatePath = info.outputPath(snapshotName)
        await writeFile(candidatePath, candidate)
        await info.attach('d5-preview', { path: candidatePath, contentType: 'image/png' })
      } else await expect(page, `Regressao visual: ${target.slug} ${size.width}x${size.height}`).toHaveScreenshot(
        snapshotName,
        { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css',
          threshold: 0.18, maxDiffPixelRatio: 0.002, timeout: 30_000 },
      )
      const reportPath = info.outputPath('d5-visual.json')
      await writeFile(reportPath, JSON.stringify({
        stage: '027-D5', mode: preview ? 'PREVIEW_NOT_BASELINE' : 'COMPARISON', reducedMotion: 'reduce', colorScheme: 'light', browser: info.project.use.browserName ?? 'chromium',
        platform: process.platform, target: target.slug, viewport: size,
        snapshotName, snapshotFile: info.snapshotPath(snapshotName),
        screenshot: { fullPage: true, scale: 'css', threshold: 0.18, maxDiffPixelRatio: 0.002 },
        pageErrors: errors,
      }, null, 2) + '\n', 'utf8')
      await info.attach('d5-visual', { path: reportPath, contentType: 'application/json' })
      console.log(`D5 VISUAL ${target.slug} ${size.width}x${size.height}: ${preview ? 'CANDIDATA, NAO HOMOLOGADA' : 'comparacao OK'}`)
    })
  }
}
