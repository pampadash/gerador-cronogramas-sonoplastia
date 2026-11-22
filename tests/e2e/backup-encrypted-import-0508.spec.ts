import { test, expect } from './fixtures.ts'
import { openVisualPage, visualPages } from './helpers/visual.ts'
import { readDatabase } from './helpers/storage.ts'
import { encryptBackup, serializeEncryptedBackup } from '../../src/backup/crypto.ts'

const password = 'senha-de-teste-importacao-0508'
const stamp = '2026-11-22T12:00:00.000Z'
const fixture = {
  format: 'gerador-cronogramas-sonoplastia', formatVersion: 1, schemaVersion: 5,
  exportedAt: stamp,
  schedules: [{ id: 'new-encrypted-0508', name: 'Novo — Ação e fé', createdAt: stamp, updatedAt: stamp, deletedAt: null }],
  versions: [], customTemplates: [], drafts: [],
}

for (const size of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`05.08: restauração criptografada sem escrita antes do consentimento ${size.width}x${size.height}`, async ({ page }) => {
    test.setTimeout(180_000)
    await openVisualPage(page, visualPages[5], size)
    const before = await readDatabase(page)
    const text = serializeEncryptedBackup(await encryptBackup(fixture, password))
    const file = page.getByLabel('Arquivo de backup criptografado', { exact: true })
    await file.setInputFiles({ name: 'backup-protegido-0508.json', mimeType: 'application/json', buffer: Buffer.from(text) })
    const secret = page.getByLabel('Senha para importar backup criptografado', { exact: true })
    const analyze = page.getByRole('button', { name: 'Descriptografar e analisar backup' })
    await expect(analyze).toBeDisabled()
    await secret.fill('senha-errada-para-0508')
    await analyze.click()
    await expect(page.getByRole('alert')).toContainText('Não foi possível abrir o backup')
    await expect(secret).toHaveValue('')
    expect(await readDatabase(page)).toEqual(before)
    await secret.fill(password)
    await analyze.click()
    await expect(page.getByText(/Análise criptografada concluída/)).toBeVisible()
    await expect(secret).toHaveValue('')
    expect(await readDatabase(page)).toEqual(before)
    await page.getByRole('button', { name: 'Conferir decisões da prévia' }).click()
    const commit = page.getByRole('button', { name: 'Confirmar importação criptografada' })
    await expect(commit).toBeDisabled()
    await page.getByRole('checkbox', { name: 'Confirmo que revisei as decisões e autorizo a importação deste arquivo criptografado.' }).check()
    await commit.click()
    await expect(page.getByText(/Importação confirmada: 1 novos/)).toBeVisible()
    const after = await readDatabase(page)
    expect(after.schedules.find(item => item.id === 'new-encrypted-0508')?.name).toBe('Novo — Ação e fé')
    expect(after.versions).toEqual(before.versions)
    expect(after.customTemplates).toEqual(before.customTemplates)
    expect(after.drafts).toEqual(before.drafts)
  })
}
