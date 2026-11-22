import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'

const stamp = '2026-11-21T12:00:00.000Z'

async function seedOne(page: import('@playwright/test').Page) {
  await page.evaluate(async (date) => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('gerador-cronogramas-sonoplastia', 6)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      request.onupgradeneeded = () => { request.transaction?.abort(); reject(new Error('Banco não inicializado')) }
    })
    try {
      const tx = db.transaction('schedules', 'readwrite')
      const completed = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      tx.objectStore('schedules').add({
        id: 'existing-0506', name: 'Local', createdAt: date, updatedAt: date, deletedAt: null,
      })
      await completed
    } finally { db.close() }
  }, stamp)
}

function syntheticBackup() {
  return {
    format: 'gerador-cronogramas-sonoplastia', formatVersion: 1, schemaVersion: 5,
    exportedAt: stamp,
    schedules: [
      { id: 'existing-0506', name: 'Backup', createdAt: stamp, updatedAt: stamp, deletedAt: null },
      { id: 'new-0506', name: 'Novo', createdAt: stamp, updatedAt: stamp, deletedAt: null },
    ],
    versions: [], customTemplates: [], drafts: [],
  }
}

test('05.06 exige escolhas e confirmação antes de importar sem parcialidade - desktop', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 1440, height: 900 })
  await seedOne(page)
  const before = await readDatabase(page)
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'backup-0506.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(syntheticBackup())),
  })
  await expect(page.getByText('Decisões explícitas: 0 de 1; pendentes: 1.')).toBeVisible()
  const review = page.getByRole('button', { name: 'Conferir decisões da prévia' })
  await expect(review).toBeDisabled()
  expect(await readDatabase(page)).toEqual(before)
  await page.getByRole('radio', { name: 'Usar backup (somente decisão futura)' }).check()
  await review.click()
  const commit = page.getByRole('button', { name: 'Confirmar importação JSON' })
  await expect(commit).toBeDisabled()
  expect(await readDatabase(page)).toEqual(before)
  await page.getByRole('checkbox', { name: 'Confirmo que revisei as decisões e autorizo a importação deste arquivo JSON.' }).check()
  await commit.click()
  await expect(page.getByText(/Importação confirmada: 1 novos, 1 substituídos/)).toBeVisible()
  const after = await readDatabase(page)
  expect(after.schedules.map(item => item.id).sort()).toEqual(['existing-0506', 'new-0506'])
  expect(after.schedules.find(item => item.id === 'existing-0506')?.name).toBe('Backup')
  expect(after.schedules.find(item => item.id === 'new-0506')?.name).toBe('Novo')
  expect(after.versions).toEqual([])
  expect(after.customTemplates).toEqual([])
  expect(after.drafts).toEqual([])
})

test('05.06 falha em concorrência sem sobrescrever local - mobile', async ({ page }) => {
  test.setTimeout(120_000)
  await openVisualPage(page, visualPages[5], { width: 390, height: 844 })
  await seedOne(page)
  await page.getByLabel('Arquivo de backup JSON', { exact: true }).setInputFiles({
    name: 'backup-stale-0506.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(syntheticBackup())),
  })
  await page.getByRole('radio', { name: 'Usar backup (somente decisão futura)' }).check()
  await page.getByRole('button', { name: 'Conferir decisões da prévia' }).click()
  // Outra aba/operação da própria sessão modifica um registro entre prévia e importação.
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('gerador-cronogramas-sonoplastia', 6)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    try {
      const tx = db.transaction('schedules', 'readwrite')
      const complete = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      tx.objectStore('schedules').put({
        id: 'existing-0506', name: 'Concorrente', createdAt: '2026-11-21T12:00:00.000Z',
        updatedAt: '2026-11-21T13:00:00.000Z', deletedAt: null,
      })
      await complete
    } finally { db.close() }
  })
  const before = await readDatabase(page)
  await page.getByRole('checkbox', { name: 'Confirmo que revisei as decisões e autorizo a importação deste arquivo JSON.' }).check()
  await page.getByRole('button', { name: 'Confirmar importação JSON' }).click()
  await expect(page.getByRole('alert')).toContainText('Os dados locais mudaram desde a análise')
  expect(await readDatabase(page)).toEqual(before)
  await expect(page.getByRole('button', { name: 'Confirmar importação JSON' })).toHaveCount(0)
})