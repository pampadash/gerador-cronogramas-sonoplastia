import { readFile } from 'node:fs/promises'
import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'

// 05.03: valida o download JSON em perfis E2E descartaveis, sem dados reais.
// Nao atualiza snapshots visuais D5.
for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`05.03 exporta backup JSON ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(120_000)
    await openVisualPage(page, visualPages[5], size)
    const before = await readDatabase(page)
    const downloadPromise = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Exportar backup JSON', exact: true }).click()
    const download = await downloadPromise
    expect(download.suggestedFilename()).toMatch(/^cronossom-backup-\d{4}-\d{2}-\d{2}T.*\.json$/)
    const json: unknown = JSON.parse(await readFile(await download.path(), 'utf8'))
    expect(json).toMatchObject({
      format: 'gerador-cronogramas-sonoplastia',
      formatVersion: 1,
      schemaVersion: 5,
      schedules: [], versions: [], customTemplates: [], drafts: [],
    })
    expect(page.getByRole('status')).toContainText('Download solicitado')
    expect(page.getByText('este arquivo não é criptografado', { exact: false })).toBeVisible()
    expect(await readDatabase(page)).toEqual(before)
  })
}