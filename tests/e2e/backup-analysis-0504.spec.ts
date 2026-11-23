import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'

const stamp = '2026-11-21T12:00:00.000Z'
const emptyBackup = () => ({
  format: 'gerador-cronogramas-sonoplastia',
  formatVersion: 1,
  schemaVersion: 5,
  exportedAt: stamp,
  schedules: [], versions: [], customTemplates: [], drafts: [],
})

test('05.04 analisa JSON valido sem importar - desktop', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 1440, height: 900 })
  const before = await readDatabase(page)
  const incoming = {
    ...emptyBackup(),
    schedules: [{ id: 'schedule-imported', name: 'Cronograma fictício', createdAt: stamp, updatedAt: stamp, deletedAt: null }],
  }
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'backup-ficticio.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(incoming)),
  })
  await expect(page.getByRole('status')).toContainText('Análise JSON concluída')
  await expect(page.getByText('Cronogramas — novos: 1; idênticos: 0; conflitos: 0; total: 1.')).toBeVisible()
  expect(await readDatabase(page)).toEqual(before)
})

test('05.04 rejeita arquivo invalido sem importar - mobile', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 390, height: 844 })
  const before = await readDatabase(page)
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'arquivo-errado.json', mimeType: 'application/json', buffer: Buffer.from('{"format":'),
  })
  await expect(page.getByRole('alert')).toContainText('JSON inválido')
  expect(await readDatabase(page)).toEqual(before)
})