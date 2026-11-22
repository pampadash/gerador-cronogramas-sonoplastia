import { readFile } from 'node:fs/promises'
import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'
import { decryptBackup } from '../../src/backup/crypto.ts'

const password = 'senha-criptografada-teste-0507'

async function seedSchedule(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('gerador-cronogramas-sonoplastia', 6)
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
      request.onupgradeneeded = () => { request.transaction?.abort(); reject(new Error('Banco não preparado')) }
    })
    try {
      const tx = db.transaction('schedules', 'readwrite')
      const finished = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
      })
      tx.objectStore('schedules').add({
        id: 'encrypted-0507', name: 'NOME-FICTICIO-0507',
        createdAt: '2026-11-21T12:00:00.000Z', updatedAt: '2026-11-21T12:00:00.000Z',
        deletedAt: null,
      })
      await finished
    } finally { db.close() }
  })
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`05.07 exporta envelope criptografado e preserva o banco ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(120_000)
    await openVisualPage(page, visualPages[5], size)
    await seedSchedule(page)
    const before = await readDatabase(page)
    const secret = page.getByLabel('Senha do backup criptografado', { exact: true })
    const confirmation = page.getByLabel('Confirmar senha do backup criptografado', { exact: true })
    const button = page.getByRole('button', { name: 'Exportar backup criptografado', exact: true })
    await expect(button).toBeDisabled()
    await secret.fill(password)
    await confirmation.fill('senha-diferente-de-teste')
    await expect(button).toBeDisabled()
    await confirmation.fill(password)
    await expect(button).toBeEnabled()
    const pending = page.waitForEvent('download')
    await button.click()
    const download = await pending
    expect(download.suggestedFilename()).toMatch(/^cronossom-backup-protegido-\d{4}-.*\.json$/)
    const serialized = await readFile(await download.path(), 'utf8')
    expect(serialized).not.toContain('NOME-FICTICIO-0507')
    expect(serialized).not.toContain(password)
    const envelope = JSON.parse(serialized)
    expect(envelope).toMatchObject({
      type: 'sonoplastia-encrypted-backup', formatVersion: 1, payloadSchemaVersion: 1,
      kdf: { name: 'PBKDF2', hash: 'SHA-256', iterations: 600000 },
      cipher: { name: 'AES-GCM', keyLength: 256, tagLength: 128 },
    })
    const restored = await decryptBackup(serialized, password)
    expect(restored).toMatchObject({
      schemaVersion: 5,
      schedules: [{ id: 'encrypted-0507', name: 'NOME-FICTICIO-0507' }],
      versions: [], customTemplates: [], drafts: [],
    })
    await expect(page.getByText('Download criptografado solicitado.', { exact: false })).toBeVisible()
    await expect(secret).toHaveValue('')
    await expect(confirmation).toHaveValue('')
    expect(await readDatabase(page)).toEqual(before)
  })
}