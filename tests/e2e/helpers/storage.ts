import type { Page } from '@playwright/test'
import type { CustomTemplateRecord, EditableDraftRecord, ScheduleRecord, ScheduleVersionRecord } from '../../../src/backup/backupSchema.ts'
import { expect, testOrigin } from '../fixtures.ts'

export interface DatabaseState {
  schedules: ScheduleRecord[]
  versions: ScheduleVersionRecord[]
  customTemplates: CustomTemplateRecord[]
  drafts: EditableDraftRecord[]
}

// Read-only observation of the real application database in the disposable test context.
export async function readDatabase(page: Page): Promise<DatabaseState> {
  expect(new URL(page.url()).origin).toBe(testOrigin)
  return page.evaluate(async (origin) => {
    if (location.origin !== origin) throw new Error('Origem incorreta')
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const request = indexedDB.open('gerador-cronogramas-sonoplastia', 6)
      request.onupgradeneeded = () => { request.transaction?.abort(); reject(new Error('Banco não inicializado pela aplicação')) }
      request.onerror = () => reject(request.error)
      request.onsuccess = () => resolve(request.result)
    })
    try {
      const tx = db.transaction(['schedules', 'versions', 'customTemplates', 'drafts'], 'readonly')
      const done = new Promise<void>((resolve, reject) => {
        tx.oncomplete = () => resolve()
        tx.onabort = () => reject(tx.error)
        tx.onerror = () => reject(tx.error)
      })
      const read = <T,>(store: string) => new Promise<T[]>((resolve, reject) => {
        const request = tx.objectStore(store).getAll()
        request.onsuccess = () => resolve(request.result as T[])
        request.onerror = () => reject(request.error)
      })
      const [schedules, versions, customTemplates, drafts] = await Promise.all([
        read<ScheduleRecord>('schedules'), read<ScheduleVersionRecord>('versions'),
        read<CustomTemplateRecord>('customTemplates'), read<EditableDraftRecord>('drafts'),
      ])
      await done
      return { schedules, versions, customTemplates, drafts }
    } finally { db.close() }
  }, testOrigin)
}

export async function activeDraftId(page: Page): Promise<string> {
  expect(new URL(page.url()).origin).toBe(testOrigin)
  return page.evaluate(() => {
    const session = sessionStorage.getItem('sonoplastia:active-draft-session')
    if (!session) throw new Error('Sessão de teste não encontrada')
    return `${session}:${sessionStorage.getItem(`sonoplastia:draft-template:${session}`) ?? 'free-text'}`
  })
}

export async function activeDraft(page: Page) {
  const id = await activeDraftId(page)
  return (await readDatabase(page)).drafts.find(draft => draft.id === id)
}

// A real IDB transaction is aborted after queuing a put, only in this test page,
// only for the specified draft in the application's database. No production change.
export async function abortDraftWrites(page: Page, id: string) {
  expect(new URL(page.url()).origin).toBe(testOrigin)
  await page.evaluate(({ origin, draftId }) => {
    if (location.origin !== origin) throw new Error('Origem incorreta')
    const state = window as Window & { __e2e027cRestore?: () => number }
    if (state.__e2e027cRestore) throw new Error('Instrumentação já instalada')
    const prototype = IDBObjectStore.prototype
    const original = prototype.put
    let hits = 0
    prototype.put = function (this: IDBObjectStore, value: unknown, key?: IDBValidKey) {
      const request = key === undefined ? original.call(this, value) : original.call(this, value, key)
      if (this.transaction.db.name === 'gerador-cronogramas-sonoplastia' && this.name === 'drafts' &&
        typeof value === 'object' && value !== null && 'id' in value && value.id === draftId) {
        hits += 1
        this.transaction.abort()
      }
      return request
    }
    state.__e2e027cRestore = () => { prototype.put = original; delete state.__e2e027cRestore; return hits }
  }, { origin: testOrigin, draftId: id })
}

export async function restoreDraftWrites(page: Page): Promise<number> {
  return page.evaluate(() => {
    const state = window as Window & { __e2e027cRestore?: () => number }
    if (!state.__e2e027cRestore) throw new Error('Instrumentação ausente')
    return state.__e2e027cRestore()
  })
}
