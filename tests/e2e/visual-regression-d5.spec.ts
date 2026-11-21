import { writeFile } from 'node:fs/promises'
import { expect, test } from './fixtures.ts'
import { openVisualPage, visualPages, visualViewports } from './helpers/visual.ts'

// 027-D5: baselines do Chromium Playwright 1.65.1 em Windows.
// 6 telas x 3 viewports; contextos locais descartaveis e rede bloqueada fora da origem.
// Captura a pagina inteira; a data da aplicacao e fixada por openVisualPage.
for (const target of visualPages) {
  for (const size of visualViewports) {
    test(`D5 visual ${target.slug} ${size.width}x${size.height}`, async ({ page }, info) => {
      test.setTimeout(120_000)
      const errors: string[] = []
      page.on('pageerror', error => errors.push(error.message))
      await openVisualPage(page, target, size)
      await page.evaluate(async () => {
        await document.fonts.ready
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
        await new Promise<void>(resolve => {
          requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
        })
      })
      expect(errors, 'Erros de JavaScript antes da captura').toEqual([])
      const snapshotName = `d5-${target.slug}-${size.width}x${size.height}.png`
      await expect(page, `Regressao visual: ${target.slug} ${size.width}x${size.height}`).toHaveScreenshot(
        snapshotName,
        { fullPage: true, animations: 'disabled', caret: 'hide', scale: 'css',
          threshold: 0.18, maxDiffPixelRatio: 0.002, timeout: 30_000 },
      )
      const reportPath = info.outputPath('d5-visual.json')
      await writeFile(reportPath, JSON.stringify({
        stage: '027-D5', browser: info.project.use.browserName ?? 'chromium',
        platform: process.platform, target: target.slug, viewport: size,
        snapshotName, snapshotFile: info.snapshotPath(snapshotName),
        screenshot: { fullPage: true, scale: 'css', threshold: 0.18, maxDiffPixelRatio: 0.002 },
        pageErrors: errors,
      }, null, 2) + '\n', 'utf8')
      await info.attach('d5-visual', { path: reportPath, contentType: 'application/json' })
      console.log(`D5 VISUAL ${target.slug} ${size.width}x${size.height}: comparacao OK`)
    })
  }
}
