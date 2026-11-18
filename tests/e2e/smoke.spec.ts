import type { Page } from '@playwright/test'
import { expect, restrictNetwork, test, testOrigin } from './fixtures.ts'

const pages = [
  ['Criar cronograma', 'Criar cronograma'],
  ['Meus modelos', 'Meus modelos'],
  ['Meus cronogramas', 'Meus cronogramas'],
  ['Lixeira', 'Lixeira'],
  ['Configurações e backup', 'Configurações e backup'],
  ['Início', 'Visão geral'],
] as const

async function probeStorage(page: Page, write: boolean) {
  return page.evaluate(async (shouldWrite) => {
    const key = 'cronossom-e2e-027b-probe'
    const value = 'ficticio-027b'
    // Separate test-only database, never the application's database.
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open(key, 1)
      request.onupgradeneeded = () => request.result.createObjectStore('markers')
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    })
    try {
      if (shouldWrite) {
        localStorage.setItem(key, value)
        sessionStorage.setItem(key, value)
        await new Promise<void>((resolve, reject) => {
          const tx = db.transaction('markers', 'readwrite')
          tx.oncomplete = () => resolve()
          tx.onerror = () => reject(tx.error)
          tx.onabort = () => reject(tx.error)
          tx.objectStore('markers').put(value, key)
        })
      }
      const indexed = await new Promise<string | null>((resolve, reject) => {
        const tx = db.transaction('markers', 'readonly')
        const request = tx.objectStore('markers').get(key)
        request.onsuccess = () => resolve((request.result as string | undefined) ?? null)
        request.onerror = () => reject(request.error)
        tx.onabort = () => reject(tx.error)
      })
      return { local: localStorage.getItem(key), session: sessionStorage.getItem(key), indexed }
    } finally { db.close() }
  }, write)
}

test('E2E-001 — inicialização da Home', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1, name: 'Visão geral', exact: true })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Atividade recente', exact: true })).toBeVisible()
  await expect(page.getByText('Os cronogramas salvos aparecerão aqui.', { exact: true })).toBeVisible()
  expect(errors).toEqual([])
})

test('E2E-002 — navegação pelas seis páginas', async ({ page }) => {
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Navegação principal', exact: true })
  for (const [label, title] of pages) {
    const button = nav.getByRole('button', { name: label, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-current', 'page')
    await expect(page.getByRole('heading', { level: 1, name: title, exact: true })).toBeVisible()
  }
})

test('E2E-003 — isolamento de armazenamento entre contextos', async ({ page, browser }) => {
  await page.goto('/')
  const marker = { local: 'ficticio-027b', session: 'ficticio-027b', indexed: 'ficticio-027b' }
  expect(await probeStorage(page, true)).toEqual(marker)
  const other = await browser.newContext({ baseURL: testOrigin, serviceWorkers: 'block' })
  try {
    await restrictNetwork(other, testOrigin)
    const otherPage = await other.newPage()
    await otherPage.goto('/')
    expect(await probeStorage(otherPage, false)).toEqual({ local: null, session: null, indexed: null })
    expect(await probeStorage(page, false)).toEqual(marker)
  } finally { await other.close() }
})
