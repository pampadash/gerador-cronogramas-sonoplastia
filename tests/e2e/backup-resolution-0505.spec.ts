import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'

const stamp = '2026-11-21T12:00:00.000Z'

async function seedSchedules(page: import('@playwright/test').Page, count: number) {
  await page.evaluate(async ({ date, total }) => {
    const database = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('gerador-cronogramas-sonoplastia', 6)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      request.onupgradeneeded = () => { request.transaction?.abort(); reject(new Error('Banco de testes não preparado')) }
    })
    try {
      const tx = database.transaction('schedules', 'readwrite')
      const finished = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
        tx.onerror = () => reject(tx.error)
      })
      for (let i = 0; i < total; i++) {
        tx.objectStore('schedules').add({
          id: `conflict-0505-${i}`, name: `Local ${i}`,
          createdAt: date, updatedAt: date, deletedAt: null,
        })
      }
      await finished
    } finally { database.close() }
  }, { date: stamp, total: count })
}

function backupWithConflicts(count: number) {
  return {
    format: 'gerador-cronogramas-sonoplastia', formatVersion: 1, schemaVersion: 5,
    exportedAt: stamp,
    schedules: Array.from({ length: count }, (_, i) => ({
      id: `conflict-0505-${i}`, name: `Backup ${i}`,
      createdAt: stamp, updatedAt: stamp, deletedAt: null,
    })),
    versions: [], customTemplates: [], drafts: [],
  }
}

test('05.05 exige decisão por conflito e não altera banco - desktop', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 1440, height: 900 })
  await seedSchedules(page, 2)
  const before = await readDatabase(page)
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'conflitos-ficticios.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backupWithConflicts(2))),
  })
  await expect(page.getByText('Decisões explícitas: 0 de 2; pendentes: 2.')).toBeVisible()
  const review = page.getByRole('button', { name: 'Conferir decisões da prévia' })
  await expect(review).toBeDisabled()
  const conflicts = page.locator('section[aria-label="Resolução manual de conflitos"] fieldset.backup-conflict-review')
  await expect(conflicts).toHaveCount(2)
  await conflicts.nth(0).getByText('Comparar campos diferentes').click()
  await expect(conflicts.nth(0).getByText('Local:')).toBeVisible()
  await conflicts.nth(0).getByRole('radio', { name: 'Manter local' }).check()
  await expect(review).toBeDisabled()
  await conflicts.nth(1).getByRole('radio', { name: 'Usar backup (somente decisão futura)' }).check()
  await expect(review).toBeEnabled()
  await review.click()
  await expect(page.getByText(/Prévia de decisões concluída: manter local 1; usar backup 1/)).toBeVisible()
  expect(await readDatabase(page)).toEqual(before)
})

test('05.05 zera decisões ao analisar novo arquivo - mobile', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 390, height: 844 })
  await seedSchedules(page, 1)
  const before = await readDatabase(page)
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'um-conflito.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backupWithConflicts(1))),
  })
  await expect(page.getByText('Decisões explícitas: 0 de 1; pendentes: 1.')).toBeVisible()
  await page.getByRole('radio', { name: 'Manter local' }).check()
  await page.getByRole('button', { name: 'Conferir decisões da prévia' }).click()
  await expect(page.getByText(/Prévia de decisões concluída/)).toBeVisible()
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'arquivo-invalido.json', mimeType: 'application/json', buffer: Buffer.from('{"broken":'),
  })
  await expect(page.getByRole('alert')).toContainText('JSON inválido')
  await expect(page.getByRole('button', { name: 'Conferir decisões da prévia' })).toHaveCount(0)
  expect(await readDatabase(page)).toEqual(before)
})
