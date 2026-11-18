import type {
  CustomTemplateRecord,
  ScheduleContent,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../backup/backupSchema.ts'
import { normalizeVisualSnapshot } from '../templates/templateSnapshot.ts'
import { isCustomTemplateId, readCustomTemplateDefinition } from '../templates/customTemplates.ts'

const DATABASE_NAME = 'gerador-cronogramas-sonoplastia'
const DATABASE_VERSION = 6
const MAX_ACTIVE_SCHEDULES = 10
const MAX_ACTIVE_VERSIONS_PER_SCHEDULE = 10

const STORES = {
  schedules: 'schedules',
  versions: 'versions',
  customTemplates: 'customTemplates',

  drafts: 'drafts',
} as const

export interface EditableDraftRecord {
  id: string
  templateId: string | null
  date: string
  contents: {
    visual: Extract<ScheduleContent, { mode: 'visual' }> | null
    freeText: Extract<ScheduleContent, { mode: 'free-text' }> | null
  }
  activeMode: ScheduleContent['mode']
  createdAt: string
  updatedAt: string
}

function normalizeVersionContent(content: ScheduleContent, allowUnresolved = false): ScheduleContent {
  return content.mode === 'visual' ? normalizeVisualSnapshot(content, allowUnresolved) : content
}

function normalizeDraftContent(draft: EditableDraftRecord, allowUnresolved = false): EditableDraftRecord {
  const visual = draft.contents.visual
  return visual ? { ...draft, contents: { ...draft.contents, visual: normalizeVisualSnapshot(visual, allowUnresolved) } } : draft
}

let databasePromise: Promise<IDBDatabase> | null = null

type StorageErrorCode =
  | 'UNAVAILABLE'
  | 'OPEN_FAILED'
  | 'TRANSACTION_FAILED'
  | 'SCHEDULE_DELETED'
  | 'VERSION_EXISTS'
  | 'SCHEDULE_LIMIT_REACHED'
  | 'VERSION_LIMIT_REACHED'
  | 'DRAFT_CONFLICT'
  | 'SOURCE_UNAVAILABLE'
  | 'SCHEDULE_EXISTS'

export class StorageError extends Error {
  public readonly code: StorageErrorCode

  constructor(message: string, code: StorageErrorCode) {
    super(message)
    this.name = 'StorageError'
    this.code = code
  }
}

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => {
      reject(
        request.error ??
          new StorageError(
            'Falha ao acessar os dados locais.',
            'TRANSACTION_FAILED',
          ),
      )
    }
  })
}

function transactionResult(transaction: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onabort = () => {
      reject(
        transaction.error ??
          new StorageError(
            'A gravação local foi cancelada.',
            'TRANSACTION_FAILED',
          ),
      )
    }
    transaction.onerror = () => {
      // O evento abort trata a rejeição da transação.
    }
  })
}

export function openAppDatabase(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(
      new StorageError(
        'Este ambiente não oferece IndexedDB. Os dados não foram salvos.',
        'UNAVAILABLE',
      ),
    )
  }

  if (databasePromise) {
    return databasePromise
  }

  databasePromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, DATABASE_VERSION)

    request.onupgradeneeded = () => {
      const database = request.result

      if (!database.objectStoreNames.contains(STORES.schedules)) {
        const store = database.createObjectStore(STORES.schedules, {
          keyPath: 'id',
        })
        store.createIndex('updatedAt', 'updatedAt')
        store.createIndex('deletedAt', 'deletedAt')
      }

      if (!database.objectStoreNames.contains(STORES.versions)) {
        const store = database.createObjectStore(STORES.versions, {
          keyPath: 'id',
        })
        store.createIndex('scheduleId', 'scheduleId')
        store.createIndex('createdAt', 'createdAt')
      }

      if (!database.objectStoreNames.contains(STORES.customTemplates)) {
        const store = database.createObjectStore(STORES.customTemplates, {
          keyPath: 'id',
        })
        store.createIndex('updatedAt', 'updatedAt')
      }

      if (!database.objectStoreNames.contains(STORES.drafts)) {
        const store = database.createObjectStore(STORES.drafts, {
          keyPath: 'id',
        })
        store.createIndex('templateId', 'templateId')
        store.createIndex('updatedAt', 'updatedAt')
      }
      const versionsStore = request.transaction?.objectStore(STORES.versions)

      if (versionsStore) {
        if (versionsStore.indexNames.contains('status')) {
          versionsStore.deleteIndex('status')
        }

        const draftsStore = request.transaction?.objectStore(STORES.drafts)

if (draftsStore) {
  const cursorRequest = draftsStore.openCursor()

  cursorRequest.onsuccess = () => {
    const cursor = cursorRequest.result
    if (!cursor) return

    const record = cursor.value as Record<string, unknown>

    if (!record.contents) {
      const templateId =
        typeof record.templateId === 'string'
          ? record.templateId
          : null

      const visualContent = templateId
        ? {
            mode: 'visual' as const,
            templateId,
            values:
              record.values &&
              typeof record.values === 'object' &&
              !Array.isArray(record.values)
                ? record.values as Record<string, unknown>
                : {},
            removedBlockIds: Array.isArray(record.removedBlockIds)
              ? record.removedBlockIds.filter(
                  (id): id is string => typeof id === 'string',
                )
              : [],
          }
        : null

      const migratedRecord: Record<string, unknown> = {
        ...record,
        templateId,
        contents: {
          visual: visualContent,
          freeText: null,
        },
        activeMode: 'visual',
      }

      delete migratedRecord.values
      delete migratedRecord.removedBlockIds

      try {
        cursor.update(normalizeDraftContent(migratedRecord as unknown as EditableDraftRecord, true))
      } catch {
        request.transaction?.abort()
        return
      }
    } else {
      try {
        cursor.update(normalizeDraftContent(record as unknown as EditableDraftRecord, true))
      } catch {
        request.transaction?.abort()
        return
      }
    }

    cursor.continue()
  }
}

        const cursorRequest = versionsStore.openCursor()

        cursorRequest.onsuccess = () => {
          const cursor = cursorRequest.result
          if (!cursor) return

          const record = cursor.value as Record<string, unknown>
          delete record.status
          delete record.finalizedAt

          try {
            const content = record.content as ScheduleContent
            cursor.update({ ...record, content: normalizeVersionContent(content, true) })
          } catch {
            request.transaction?.abort()
            return
          }
          cursor.continue()
        }
      }
    }

    request.onsuccess = () => {
      const database = request.result

      database.onversionchange = () => {
        database.close()
        databasePromise = null
      }

      resolve(database)
    }

    request.onerror = () => {
      databasePromise = null
      reject(
        new StorageError(
          'Não foi possível abrir o armazenamento local.',
          'OPEN_FAILED',
        ),
      )
    }

    request.onblocked = () => {
      databasePromise = null
      reject(
        new StorageError(
          'O armazenamento está bloqueado por outra aba aberta do aplicativo.',
          'OPEN_FAILED',
        ),
      )
    }
  })

  return databasePromise
}

export async function closeAppDatabase(): Promise<void> {
  if (!databasePromise) {
    return
  }

  const pendingDatabase = databasePromise
  databasePromise = null

  try {
    const database = await pendingDatabase
    database.close()
  } catch {
    // Não há conexão aberta para fechar.
  }
}

export interface HistorySource {
  scheduleId: string
  versionId: string
}

function sourceIsActive(schedule: ScheduleRecord | undefined, version: ScheduleVersionRecord | undefined, source: HistorySource): version is ScheduleVersionRecord {
  return !!schedule && schedule.deletedAt == null && !!version && version.deletedAt == null && version.scheduleId === source.scheduleId && version.id === source.versionId
}

function unavailableSource(): StorageError {
  return new StorageError('O cronograma ou a versão de origem não está mais ativo. Seu rascunho foi preservado; restaure a origem ou inicie outro cronograma explicitamente.', 'SOURCE_UNAVAILABLE')
}

// A consulta é consistente entre os dois armazenamentos. Não usa a cópia em memória como autorização.
export async function verifyActiveHistorySource(source: HistorySource): Promise<ScheduleVersionRecord> {
  const database = await openAppDatabase()
  const tx = database.transaction([STORES.schedules, STORES.versions], 'readonly')
  const [schedule, version] = await Promise.all([
    requestResult(tx.objectStore(STORES.schedules).get(source.scheduleId)) as Promise<ScheduleRecord | undefined>,
    requestResult(tx.objectStore(STORES.versions).get(source.versionId)) as Promise<ScheduleVersionRecord | undefined>,
  ])
  if (!sourceIsActive(schedule, version, source)) throw unavailableSource()
  return version
}

// A origem é conferida dentro da mesma transação de escrita, inclusive quando a data cria outro cronograma.
function checkHistorySource(
  schedules: IDBObjectStore, versions: IDBObjectStore, source: HistorySource | undefined,
  onSuccess: () => void, onFailure: (error: StorageError) => void,
): void {
  if (!source) { onSuccess(); return }
  const scheduleRequest = schedules.get(source.scheduleId)
  scheduleRequest.onerror = () => onFailure(unavailableSource())
  scheduleRequest.onsuccess = () => {
    const versionRequest = versions.get(source.versionId)
    versionRequest.onerror = () => onFailure(unavailableSource())
    versionRequest.onsuccess = () => {
      if (!sourceIsActive(scheduleRequest.result as ScheduleRecord | undefined, versionRequest.result as ScheduleVersionRecord | undefined, source)) {
        onFailure(unavailableSource())
      } else onSuccess()
    }
  }
}

export async function saveDraft(
  schedule: ScheduleRecord,
  version: ScheduleVersionRecord,
  options: { newScheduleOnly?: boolean; source?: HistorySource } = {},
): Promise<void> {
  version = { ...version, content: normalizeVersionContent(version.content) }
  if (version.scheduleId !== schedule.id) {
    throw new StorageError(
      'A versão não pertence ao cronograma informado.',
      'TRANSACTION_FAILED',
    )
  }

  if (schedule.deletedAt != null) {
    throw new StorageError(
      'Não é possível salvar um rascunho de um cronograma excluído.',
      'SCHEDULE_DELETED',
    )
  }

  const database = await openAppDatabase()
  const transaction = database.transaction(
    [STORES.schedules, STORES.versions],
    'readwrite',
  )
  const completion = transactionResult(transaction)
  const schedules = transaction.objectStore(STORES.schedules)
  const versions = transaction.objectStore(STORES.versions)

  let guardError: StorageError | null = null
  let scheduleChecked = false
  let scheduleCountChecked = false
  let sourceChecked = false
  let activeScheduleCount = 0
  let versionChecked = false
  let versionCountChecked = false
  let activeVersionCount = 0
  let existingSchedule: ScheduleRecord | undefined
  let existingVersion: ScheduleVersionRecord | undefined

  const abortWithError = (error: StorageError) => {
    if (guardError) return
    guardError = error

    try {
      transaction.abort()
    } catch {
      // A transação já pode ter sido encerrada.
    }
  }

  const validateAndSave = () => {
    if (
      !scheduleChecked ||
      !versionChecked ||
      !scheduleCountChecked ||
      !versionCountChecked ||
      !sourceChecked ||
      guardError
    ) {
      return
    }

    if (existingSchedule && existingSchedule.deletedAt != null) {
      abortWithError(
        new StorageError(
          'Este cronograma está na lixeira. Restaure-o antes de salvar.',
          'SCHEDULE_DELETED',
        ),
      )
      return
    }

    if (
      !existingSchedule &&
      activeScheduleCount >= MAX_ACTIVE_SCHEDULES
    ) {
      abortWithError(
        new StorageError(
          'Limite de 10 cronogramas ativos atingido. Mova um cronograma para a lixeira antes de criar outro.',
          'SCHEDULE_LIMIT_REACHED',
        ),
      )
      return
    }

    if (existingVersion) {
      abortWithError(new StorageError('Este identificador de versão já está em uso. Versões históricas não podem ser sobrescritas.', 'VERSION_EXISTS'))
      return
    }
    if (options.newScheduleOnly && existingSchedule) {
      abortWithError(new StorageError('O identificador do novo cronograma já está em uso.', 'SCHEDULE_EXISTS'))
      return
    }

    if (activeVersionCount >= MAX_ACTIVE_VERSIONS_PER_SCHEDULE) {
      abortWithError(
        new StorageError(
          'Limite de 10 versões ativas atingido. Mova uma versão para a lixeira ou duplique o cronograma.',
          'VERSION_LIMIT_REACHED',
        ),
      )
      return
    }

    if (existingSchedule) {
      schedules.put({ ...existingSchedule, updatedAt: [existingSchedule.updatedAt, schedule.updatedAt, version.createdAt].sort().at(-1)! })
    } else schedules.add(schedule)
    versions.add(version)
  }

  checkHistorySource(schedules, versions, options.source, () => { sourceChecked = true; validateAndSave() }, abortWithError)

  const scheduleCountRequest = schedules.getAll()

  scheduleCountRequest.onsuccess = () => {
    const records = scheduleCountRequest.result as ScheduleRecord[]
    activeScheduleCount = records.filter(
      (record) => record.deletedAt === null || record.deletedAt === undefined,
    ).length
    scheduleCountChecked = true
    validateAndSave()
  }

  scheduleCountRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o limite de cronogramas.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  const existingScheduleRequest = schedules.get(schedule.id)

  existingScheduleRequest.onsuccess = () => {
    existingSchedule = existingScheduleRequest.result as
      | ScheduleRecord
      | undefined
    scheduleChecked = true
    validateAndSave()
  }

  existingScheduleRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o cronograma existente.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  const existingVersionRequest = versions.get(version.id)

  existingVersionRequest.onsuccess = () => {
    existingVersion = existingVersionRequest.result as
      | ScheduleVersionRecord
      | undefined
    versionChecked = true
    validateAndSave()
  }

  existingVersionRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar a versão existente.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  const versionCountRequest = versions.getAll()

  versionCountRequest.onsuccess = () => {
    const records = versionCountRequest.result as ScheduleVersionRecord[]
    activeVersionCount = records.filter(
      (record) =>
        record.scheduleId === schedule.id &&
        (record.deletedAt === null || record.deletedAt === undefined),
    ).length
    versionCountChecked = true
    validateAndSave()
  }

  versionCountRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o limite de versões.',
        'TRANSACTION_FAILED',
      ),
    )
  }
  try {
    await completion
  } catch (error) {
    if (guardError) {
      throw guardError
    }

    throw error
  }
}


export async function createScheduleVersion(
  scheduleId: string,
  version: ScheduleVersionRecord,
  source?: HistorySource,
): Promise<void> {
  version = { ...version, content: normalizeVersionContent(version.content) }
  if (version.scheduleId !== scheduleId) {
    throw new StorageError(
      'A versão não pertence ao cronograma informado.',
      'TRANSACTION_FAILED',
    )
  }

  const database = await openAppDatabase()
  const transaction = database.transaction(
    [STORES.schedules, STORES.versions],
    'readwrite',
  )
  const completion = transactionResult(transaction)
  const schedules = transaction.objectStore(STORES.schedules)
  const versions = transaction.objectStore(STORES.versions)

  let guardError: StorageError | null = null
  let scheduleChecked = false
  let versionChecked = false
  let versionCountChecked = false
  let sourceChecked = false
  let activeVersionCount = 0
  let existingSchedule: ScheduleRecord | undefined
  let existingVersion: ScheduleVersionRecord | undefined

  const abortWithError = (error: StorageError) => {
    if (guardError) return

    guardError = error

    try {
      transaction.abort()
    } catch {
      // A transação pode já ter sido encerrada.
    }
  }

  const validateAndSave = () => {
    if (!scheduleChecked || !versionChecked || !versionCountChecked || !sourceChecked || guardError) return

    if (!existingSchedule) {
      abortWithError(
        new StorageError(
          'O cronograma informado não existe.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    if (existingSchedule.deletedAt != null) {
      abortWithError(
        new StorageError(
          'Não é possível criar versões de um cronograma na lixeira.',
          'SCHEDULE_DELETED',
        ),
      )
      return
    }

    if (existingVersion) {
      abortWithError(
        new StorageError(
          'Este identificador de versão já está em uso.',
          'VERSION_EXISTS',
        ),
      )
      return
    }

    if (activeVersionCount >= MAX_ACTIVE_VERSIONS_PER_SCHEDULE) {
      abortWithError(
        new StorageError(
          'Limite de 10 versões ativas atingido. Mova uma versão para a lixeira ou duplique o cronograma.',
          'VERSION_LIMIT_REACHED',
        ),
      )
      return
    }

    schedules.put({
      ...existingSchedule,
      updatedAt: existingSchedule.updatedAt > version.createdAt ? existingSchedule.updatedAt : version.createdAt,
    })

    versions.add(version)
  }

  checkHistorySource(schedules, versions, source, () => { sourceChecked = true; validateAndSave() }, abortWithError)
  const versionCountRequest = versions.getAll()

  versionCountRequest.onsuccess = () => {
    const records = versionCountRequest.result as ScheduleVersionRecord[]
    activeVersionCount = records.filter(
      (record) =>
        record.scheduleId === scheduleId &&
        (record.deletedAt === null || record.deletedAt === undefined),
    ).length
    versionCountChecked = true
    validateAndSave()
  }

  versionCountRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o limite de versões.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  const scheduleRequest = schedules.get(scheduleId)

  scheduleRequest.onsuccess = () => {
    existingSchedule = scheduleRequest.result as
      | ScheduleRecord
      | undefined
    scheduleChecked = true
    validateAndSave()
  }

  scheduleRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o cronograma.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  const versionRequest = versions.get(version.id)

  versionRequest.onsuccess = () => {
    existingVersion = versionRequest.result as
      | ScheduleVersionRecord
      | undefined
    versionChecked = true
    validateAndSave()
  }

  versionRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o identificador da versão.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  try {
    await completion
  } catch (error) {
    if (guardError) throw guardError
    throw error
  }
}

export type DuplicateScheduleRequest =
  | { mode: 'selected'; versionId: string }
  | { mode: 'all'; expectedVersionIds: string[] }

// Uma transação inclui todas as leituras de origem, limites e gravações da cópia.
export async function duplicateSchedule(scheduleId: string, request: DuplicateScheduleRequest): Promise<ScheduleRecord> {
  const database = await openAppDatabase()
  const tx = database.transaction([STORES.schedules, STORES.versions], 'readwrite')
  const completion = transactionResult(tx)
  const schedules = tx.objectStore(STORES.schedules)
  const versions = tx.objectStore(STORES.versions)
  let copy: ScheduleRecord | undefined
  let guardError: unknown
  const abort = (error: unknown) => {
    guardError = error
    try { tx.abort() } catch { /* A transação pode já ter sido encerrada. */ }
  }
  const scheduleRequest = schedules.getAll()
  scheduleRequest.onsuccess = () => {
    const records = scheduleRequest.result as ScheduleRecord[]
    const source = records.find(record => record.id === scheduleId && record.deletedAt == null)
    if (!source) { abort(unavailableSource()); return }
    if (records.filter(record => record.deletedAt == null).length >= MAX_ACTIVE_SCHEDULES) {
      abort(new StorageError('Limite de 10 cronogramas ativos atingido. Mova um cronograma para a lixeira antes de duplicar.', 'SCHEDULE_LIMIT_REACHED'))
      return
    }
    const versionRequest = versions.index('scheduleId').getAll(scheduleId)
    versionRequest.onsuccess = () => {
      try {
        const active = (versionRequest.result as ScheduleVersionRecord[]).filter(version => version.deletedAt == null)
        const selected = request.mode === 'selected'
          ? active.filter(version => version.id === request.versionId)
          : active
        if (!selected.length) throw unavailableSource()
        if (request.mode === 'all') {
          const expected = new Set(request.expectedVersionIds)
          if (expected.size !== request.expectedVersionIds.length || expected.size !== active.length || active.some(version => !expected.has(version.id))) {
            throw new StorageError('O histórico ativo mudou. Feche a janela, atualize o histórico e confira as versões antes de duplicar.', 'SOURCE_UNAVAILABLE')
          }
        }
        if (selected.length > MAX_ACTIVE_VERSIONS_PER_SCHEDULE) {
          throw new StorageError('O histórico excede o limite de 10 versões ativas. Selecione somente uma versão ou revise o histórico.', 'VERSION_LIMIT_REACHED')
        }
        // Novas datas de criação, em ordem histórica; a data da programação não muda.
        // A consulta do histórico também ordena por createdAt decrescente; o sort estável
        // mantém a ordem do índice em empates, e reverse permite recriá-la com novas datas.
        selected.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).reverse()
        const now = Date.now()
        const createdAt = new Date(now - selected.length + 1).toISOString()
        const destination: ScheduleRecord = {
          id: crypto.randomUUID(), name: `${source.name || 'Cronograma sem nome'} (Cópia)`,
          createdAt, updatedAt: new Date(now).toISOString(), deletedAt: null,
        }
        const copies = selected.map((version, index): ScheduleVersionRecord => ({
          ...version, id: crypto.randomUUID(), scheduleId: destination.id,
          content: normalizeVersionContent(structuredClone(version.content)),
          createdAt: new Date(now - selected.length + 1 + index).toISOString(), deletedAt: null,
        }))
        // add, nunca put: uma colisão de IDs aborta toda a transação.
        schedules.add(destination)
        for (const version of copies) versions.add(version)
        copy = destination
      } catch (error) { abort(error) }
    }
  }
  try { await completion } catch (error) { throw guardError ?? error }
  if (!copy) throw new StorageError('Não foi possível duplicar o cronograma.', 'TRANSACTION_FAILED')
  return copy
}

export async function getSchedule(
  id: string,
): Promise<ScheduleRecord | undefined> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.schedules, 'readonly')

  return requestResult(
    transaction.objectStore(STORES.schedules).get(id),
  )
}

export async function getSchedules(
  options: { includeDeleted?: boolean } = {},
): Promise<ScheduleRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.schedules, 'readonly')
  const records = (await requestResult(
    transaction.objectStore(STORES.schedules).getAll(),
  )) as ScheduleRecord[]

  const visibleRecords = options.includeDeleted
    ? records
    : records.filter(
        (record) =>
          record.deletedAt === null || record.deletedAt === undefined,
      )

  return visibleRecords.sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export async function getScheduleVersions(
  scheduleId: string,
  options: { includeDeleted?: boolean } = {},
): Promise<ScheduleVersionRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.versions, 'readonly')
  const index = transaction
    .objectStore(STORES.versions)
    .index('scheduleId')

  const records = (await requestResult(
    index.getAll(scheduleId),
  )) as ScheduleVersionRecord[]

  const versions = options.includeDeleted
    ? records
    : records.filter(
        (version) =>
          version.deletedAt === null || version.deletedAt === undefined,
      )

  return versions.sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}


function nextScheduleActivity(schedule: ScheduleRecord, proposed: string): string {
  const updated = Date.parse(schedule.updatedAt)
  const created = Date.parse(schedule.createdAt)
  const candidate = Date.parse(proposed)
  if (![updated, created, candidate].every(Number.isFinite)) throw new StorageError('Data de atualização inválida. Os dados foram preservados.', 'TRANSACTION_FAILED')
  return new Date(Math.max(updated + 1, created, candidate)).toISOString()
}

export interface TrashRecord {
  schedule: ScheduleRecord
  versions: ScheduleVersionRecord[]
}

export interface TrashContents {
  deletedSchedules: TrashRecord[]
  deletedVersions: TrashRecord[]
}

// Uma leitura consistente das duas coleções, sem modificar os dados.
export async function getTrashContents(): Promise<TrashContents> {
  const db = await openAppDatabase()
  const tx = db.transaction([STORES.schedules, STORES.versions], 'readonly')
  const completion = transactionResult(tx)
  const [schedules, versions] = await Promise.all([
    requestResult<ScheduleRecord[]>(tx.objectStore(STORES.schedules).getAll()),
    requestResult<ScheduleVersionRecord[]>(tx.objectStore(STORES.versions).getAll()),
    completion,
  ])
  const groups = new Map<string, ScheduleVersionRecord[]>()
  for (const version of versions) {
    const group = groups.get(version.scheduleId) ?? []
    group.push(version)
    groups.set(version.scheduleId, group)
  }
  const records = schedules.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id)).map(schedule => ({
    schedule, versions: (groups.get(schedule.id) ?? []).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
  }))
  return {
    deletedSchedules: records.filter(item => item.schedule.deletedAt != null),
    deletedVersions: records.filter(item => item.schedule.deletedAt == null)
      .map(item => ({ ...item, versions: item.versions.filter(version => version.deletedAt != null) }))
      .filter(item => item.versions.length > 0),
  }
}

export interface TrashPurgeTarget {
  scheduleId: string
  deletedAt: string | null
  updatedAt: string
  versions: { id: string; deletedAt: string | null }[]
}

export function trashPurgeTarget({ schedule, versions }: TrashRecord): TrashPurgeTarget {
  return {
    scheduleId: schedule.id, deletedAt: schedule.deletedAt ?? null, updatedAt: schedule.updatedAt,
    versions: versions.map(version => ({ id: version.id, deletedAt: version.deletedAt ?? null })).sort((a, b) => a.id.localeCompare(b.id)),
  }
}

export interface HomeActivity {
  total: number
  recent: { schedule: ScheduleRecord; latestVersion: ScheduleVersionRecord | null }[]
}

// Leitura da Home limitada às versões dos três cronogramas mais recentes.
export async function getHomeActivity(): Promise<HomeActivity> {
  const db = await openAppDatabase()
  const tx = db.transaction([STORES.schedules, STORES.versions], 'readonly')
  const completion = transactionResult(tx)
  let result: HomeActivity = { total: 0, recent: [] }
  const request = tx.objectStore(STORES.schedules).getAll()
  request.onsuccess = () => {
    const schedules = (request.result as ScheduleRecord[]).filter(item => item.deletedAt == null)
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id))
    result = { total: schedules.length, recent: schedules.slice(0, 3).map(schedule => ({ schedule, latestVersion: null })) }
    for (const item of result.recent) {
      const versions = tx.objectStore(STORES.versions).index('scheduleId').getAll(item.schedule.id)
      versions.onsuccess = () => {
        item.latestVersion = (versions.result as ScheduleVersionRecord[]).filter(version => version.deletedAt == null)
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
      }
    }
  }
  await completion
  return result
}

export async function markVersionDeleted(
  versionId: string,
  deletedAt: string,
): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction([STORES.schedules, STORES.versions], 'readwrite')
  const completion = transactionResult(transaction)
  const store = transaction.objectStore(STORES.versions)
  const schedules = transaction.objectStore(STORES.schedules)
  const request = store.get(versionId)

  let guardError: StorageError | null = null

  request.onsuccess = () => {
    const version = request.result as ScheduleVersionRecord | undefined

    if (!version) {
      guardError = new StorageError(
        'A versão informada não existe.',
        'TRANSACTION_FAILED',
      )
      transaction.abort()
      return
    }

    if (version.deletedAt !== null && version.deletedAt !== undefined) {
      guardError = new StorageError(
        'Esta versão já está na lixeira.',
        'TRANSACTION_FAILED',
      )
      transaction.abort()
      return
    }

    const parent = schedules.get(version.scheduleId)
    parent.onsuccess = () => {
      const schedule = parent.result as ScheduleRecord | undefined
      if (!schedule || schedule.deletedAt != null) {
        guardError = new StorageError('O cronograma de origem não está ativo.', 'SCHEDULE_DELETED')
        transaction.abort()
        return
      }
      try {
        const updatedAt = nextScheduleActivity(schedule, deletedAt)
        store.put({ ...version, deletedAt })
        schedules.put({ ...schedule, updatedAt })
      } catch (error) {
        guardError = new StorageError(error instanceof Error ? error.message : 'Não foi possível mover a versão.', 'TRANSACTION_FAILED')
        transaction.abort()
      }
    }
  }

  request.onerror = () => {
    guardError = new StorageError(
      'Não foi possível consultar a versão.',
      'TRANSACTION_FAILED',
    )
    transaction.abort()
  }

  try {
    await completion
  } catch (error) {
    if (guardError) throw guardError
    throw error
  }
}

export async function restoreScheduleVersion(
  versionId: string,
): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(
    [STORES.schedules, STORES.versions],
    'readwrite',
  )
  const completion = transactionResult(transaction)
  const schedules = transaction.objectStore(STORES.schedules)
  const versions = transaction.objectStore(STORES.versions)
  const versionRequest = versions.get(versionId)

  let guardError: StorageError | null = null

  const abortWithError = (error: StorageError) => {
    guardError = error
    try {
      transaction.abort()
    } catch {
      // A transacao pode ja ter sido encerrada.
    }
  }

  versionRequest.onsuccess = () => {
    const version = versionRequest.result as ScheduleVersionRecord | undefined

    if (!version) {
      abortWithError(
        new StorageError(
          'A versão informada não existe.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    if (version.deletedAt === null || version.deletedAt === undefined) {
      abortWithError(
        new StorageError(
          'Esta versão não está na lixeira.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    const scheduleRequest = schedules.get(version.scheduleId)

    scheduleRequest.onsuccess = () => {
      const schedule = scheduleRequest.result as ScheduleRecord | undefined

      if (!schedule) {
        abortWithError(
          new StorageError(
            'O cronograma correspondente não existe.',
            'TRANSACTION_FAILED',
          ),
        )
        return
      }

      if (schedule.deletedAt !== null && schedule.deletedAt !== undefined) {
        abortWithError(
          new StorageError(
            'Restaure o cronograma antes de restaurar esta versão.',
            'SCHEDULE_DELETED',
          ),
        )
        return
      }

      const versionCountRequest = versions.getAll()

      versionCountRequest.onsuccess = () => {
        const records = versionCountRequest.result as ScheduleVersionRecord[]
        const activeVersionCount = records.filter(
          (record) =>
            record.scheduleId === version.scheduleId &&
            (record.deletedAt === null || record.deletedAt === undefined),
        ).length

        if (activeVersionCount >= MAX_ACTIVE_VERSIONS_PER_SCHEDULE) {
          abortWithError(
            new StorageError(
              'Limite de 10 versões ativas atingido. Mova outra versão para a lixeira antes de restaurar esta versão.',
              'VERSION_LIMIT_REACHED',
            ),
          )
          return
        }

        const updatedAt = nextScheduleActivity(schedule, new Date().toISOString())
        versions.put({ ...version, deletedAt: null })
        schedules.put({ ...schedule, updatedAt })
      }

      versionCountRequest.onerror = () => {
        abortWithError(
          new StorageError(
            'Não foi possível verificar o limite de versões.',
            'TRANSACTION_FAILED',
          ),
        )
      }
    }

    scheduleRequest.onerror = () => {
      abortWithError(
        new StorageError(
          'Não foi possível consultar o cronograma.',
          'TRANSACTION_FAILED',
        ),
      )
    }
  }

  versionRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível consultar a versão.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  try {
    await completion
  } catch (error) {
    if (guardError) throw guardError
    throw error
  }
}

/** Criação com null; atualização exige a revisão (updatedAt) que o editor efetivamente carregou.
 * A comparação e a gravação são atômicas, inclusive entre conexões/abas.
 * A revisão avança mesmo quando o relógio não avançou ou retrocedeu.
 */
export async function saveEditableDraft(
  draft: EditableDraftRecord,
  expectedUpdatedAt: string | null = null,
): Promise<EditableDraftRecord> {
  const normalized = normalizeDraftContent(draft)
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readwrite')
  const completion = transactionResult(transaction)
  const store = transaction.objectStore(STORES.drafts)
  const request = store.get(normalized.id)
  let guardError: StorageError | null = null
  let persisted = normalized
  request.onsuccess = () => {
    const previous = request.result as EditableDraftRecord | undefined
    if ((previous?.updatedAt ?? null) !== expectedUpdatedAt) {
      guardError = new StorageError('Outro editor alterou ou removeu este rascunho. A gravação foi bloqueada; exporte seu conteúdo antes de recarregar.', 'DRAFT_CONFLICT')
      transaction.abort()
      return
    }
    // Um editor sem alterações não cria uma nova revisão ao perder foco.
    if (previous && previous.templateId === normalized.templateId && previous.date === normalized.date && previous.activeMode === normalized.activeMode && JSON.stringify(previous.contents) === JSON.stringify(normalized.contents)) {
      persisted = previous
      return
    }
    const nextTime = Date.parse(normalized.updatedAt)
    const previousTime = previous ? Date.parse(previous.updatedAt) : -Infinity
    if (!Number.isFinite(nextTime) || (previous && !Number.isFinite(previousTime))) {
      guardError = new StorageError('Data de revisão do rascunho inválida. Os dados anteriores foram preservados.', 'TRANSACTION_FAILED')
      transaction.abort()
      return
    }
    const updatedAt = new Date(Math.max(nextTime, previousTime + 1)).toISOString()
    persisted = { ...normalized, createdAt: previous?.createdAt ?? normalized.createdAt, updatedAt }
    store.put(persisted)
  }
  try { await completion } catch (error) { if (guardError) throw guardError; throw error }
  return persisted
}

/** Uma cópia recuperada não contém identidade histórica; os dados originais permanecem intactos. */
export interface RecoveredDraft {
  sessionId: string
  draft: EditableDraftRecord
}

function recoveryContent(source: EditableDraftRecord): EditableDraftRecord {
  if (typeof source.id !== 'string' || !source.id || typeof source.date !== 'string' ||
      !Number.isFinite(Date.parse(source.updatedAt)) || !source.contents ||
      (source.activeMode !== 'visual' && source.activeMode !== 'free-text')) {
    throw new Error('Rascunho com metadados inválidos. O original foi preservado.')
  }
  const { visual, freeText } = source.contents
  if (source.templateId !== null && (typeof source.templateId !== 'string' ||
      (source.templateId !== 'saturday' && source.templateId !== 'sunday' && !isCustomTemplateId(source.templateId)))) {
    throw new Error('Identificador de modelo inválido. O original foi preservado.')
  }
  if ((source.templateId !== null && !visual) || (visual && visual.templateId !== source.templateId)) {
    throw new Error('Definição histórica ausente ou incompatível. O original foi preservado.')
  }
  if (visual && (visual.mode !== 'visual' || !visual.values || typeof visual.values !== 'object' || Array.isArray(visual.values) ||
      !Array.isArray(visual.removedBlockIds) || visual.removedBlockIds.some(id => typeof id !== 'string'))) {
    throw new Error('Conteúdo visual inválido. O original foi preservado.')
  }
  if (freeText && (freeText.mode !== 'free-text' || typeof freeText.text !== 'string')) {
    throw new Error('Conteúdo em texto livre inválido. O original foi preservado.')
  }
  // Para oficiais legados, somente a definição congelada é aceita; nunca a definição atual.
  const normalized = normalizeDraftContent(structuredClone(source), true)
  if (normalized.contents.visual && !normalized.contents.visual.templateSnapshot) {
    throw new Error('Modelo histórico não resolvido. O rascunho foi preservado e não será reinterpretado.')
  }
  return normalized
}

export function draftRecoveryIssue(source: EditableDraftRecord): string | null {
  try { recoveryContent(source); return null }
  catch (error) { return error instanceof Error ? error.message : 'Rascunho indisponível para recuperação. O original foi preservado.' }
}

export async function getEditableDrafts(): Promise<EditableDraftRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readonly')
  const drafts = await requestResult<EditableDraftRecord[]>(transaction.objectStore(STORES.drafts).getAll())
  return drafts.sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)) || String(a.id).localeCompare(String(b.id)))
}

/** Revalida a revisão na mesma transação da cópia. Não grava cronogramas, versões ou modelos. */
export async function recoverEditableDraft(sourceId: string, expectedUpdatedAt: string): Promise<RecoveredDraft> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readwrite')
  const completion = transactionResult(transaction)
  const store = transaction.objectStore(STORES.drafts)
  let result: RecoveredDraft | undefined
  let guardError: unknown
  const abort = (error: unknown) => {
    guardError = error
    try { transaction.abort() } catch { /* A transação pode já ter sido encerrada. */ }
  }
  const request = store.get(sourceId)
  request.onsuccess = () => {
    try {
      const source = request.result as EditableDraftRecord | undefined
      if (!source || !expectedUpdatedAt || source.updatedAt !== expectedUpdatedAt) {
        throw new StorageError('O rascunho mudou ou não está mais disponível. Atualize a lista antes de recuperar.', 'DRAFT_CONFLICT')
      }
      const content = recoveryContent(source)
      const sessionId = crypto.randomUUID()
      const now = new Date().toISOString()
      const draft: EditableDraftRecord = {
        id: `${sessionId}:${content.templateId ?? 'free-text'}`,
        templateId: content.templateId,
        date: content.date,
        contents: content.contents,
        activeMode: content.activeMode,
        createdAt: now,
        updatedAt: now,
      }
      // add impede que uma colisão de destino sobrescreva qualquer registro.
      store.add(draft)
      result = { sessionId, draft }
    } catch (error) { abort(error) }
  }
  try { await completion } catch (error) { throw guardError ?? error }
  if (!result) throw new StorageError('Não foi possível recuperar o rascunho.', 'TRANSACTION_FAILED')
  return result
}

export async function getEditableDraft(
  id: string,
): Promise<EditableDraftRecord | undefined> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readonly')

  return (await requestResult(
    transaction.objectStore(STORES.drafts).get(id),
  )) as EditableDraftRecord | undefined
}

export async function getEditableDraftsForTemplate(
  templateId: string,
): Promise<EditableDraftRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readonly')
  const index = transaction.objectStore(STORES.drafts).index('templateId')

  const drafts = (await requestResult(
    index.getAll(templateId),
  )) as EditableDraftRecord[]

  return drafts.sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export async function deleteEditableDraft(id: string): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readwrite')
  const completion = transactionResult(transaction)

  transaction.objectStore(STORES.drafts).delete(id)

  await completion
}
export async function saveCustomTemplate(
  template: CustomTemplateRecord,
): Promise<void> {
  if (!isCustomTemplateId(template.id)) throw new Error('Modelos oficiais são protegidos.')
  const database = await openAppDatabase()
  const transaction = database.transaction(
    STORES.customTemplates,
    'readwrite',
  )
  const completion = transactionResult(transaction)

  transaction.objectStore(STORES.customTemplates).put(template)

  await completion
}

export async function getCustomTemplate(id: string): Promise<CustomTemplateRecord | undefined> {
  const database = await openAppDatabase()
  const tx = database.transaction(STORES.customTemplates, 'readonly')
  return await requestResult(tx.objectStore(STORES.customTemplates).get(id)) as CustomTemplateRecord | undefined
}

/** Gestão interativa: criação sem colisão, edição/exclusão com controle de concorrência. */
async function changeManagedTemplate(id: string, expectedUpdatedAt: string | null, next: CustomTemplateRecord | null): Promise<void> {
  if (!isCustomTemplateId(id)) throw new Error('Modelos oficiais são protegidos.')
  if (next) {
    const definition = readCustomTemplateDefinition(next)
    if (next.id !== id || !definition.blocks.length) throw new Error('Definição vazia ou identificador incompatível.')
    const created = Date.parse(next.createdAt)
    const updated = Date.parse(next.updatedAt)
    if (!Number.isFinite(created) || !Number.isFinite(updated) || updated < created) throw new Error('Datas do modelo inválidas.')
    next = { ...next, definition }
  }
  const database = await openAppDatabase()
  const tx = database.transaction(STORES.customTemplates, 'readwrite')
  const completion = transactionResult(tx)
  const store = tx.objectStore(STORES.customTemplates)
  let conflict: Error | undefined
  const req = store.get(id)
  req.onsuccess = () => {
    const current = req.result as CustomTemplateRecord | undefined
    if ((expectedUpdatedAt === null ? current !== undefined : !current || current.updatedAt !== expectedUpdatedAt)
      || (next && current && (next.createdAt !== current.createdAt || Date.parse(next.updatedAt) <= Date.parse(current.updatedAt)))) {
      conflict = new Error('O modelo mudou ou foi removido em outra sessão. Reabra a lista antes de tentar novamente.')
      tx.abort()
      return
    }
    if (next) {
      if (current) store.put(next)
      else store.add(next)
    } else store.delete(id)
  }
  try { await completion } catch (error) { throw conflict ?? error }
}

export async function saveManagedCustomTemplate(record: CustomTemplateRecord, expectedUpdatedAt: string | null): Promise<void> {
  await changeManagedTemplate(record.id, expectedUpdatedAt, record)
}

export async function deleteManagedCustomTemplate(id: string, expectedUpdatedAt: string): Promise<void> {
  await changeManagedTemplate(id, expectedUpdatedAt, null)
}

export async function getCustomTemplates(): Promise<CustomTemplateRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(
    STORES.customTemplates,
    'readonly',
  )

  const templates = (await requestResult(
    transaction.objectStore(STORES.customTemplates).getAll(),
  )) as CustomTemplateRecord[]

  return templates.sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}


export async function restoreSchedule(id: string): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.schedules, 'readwrite')
  const completion = transactionResult(transaction)
  const store = transaction.objectStore(STORES.schedules)
  const scheduleRequest = store.get(id)
  const schedulesRequest = store.getAll()

  let guardError: StorageError | null = null
  let scheduleChecked = false
  let schedulesChecked = false
  let existingSchedule: ScheduleRecord | undefined
  let records: ScheduleRecord[] = []

  const abortWithError = (error: StorageError) => {
    guardError = error
    transaction.abort()
  }

  const validateAndRestore = () => {
    if (!scheduleChecked || !schedulesChecked || guardError) {
      return
    }

    if (!existingSchedule) {
      abortWithError(
        new StorageError(
          'O cronograma informado não existe.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    if (
      existingSchedule.deletedAt === null ||
      existingSchedule.deletedAt === undefined
    ) {
      abortWithError(
        new StorageError(
          'O cronograma não está na lixeira.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    const activeScheduleCount = records.filter(
      (record) =>
        record.deletedAt === null || record.deletedAt === undefined,
    ).length

    if (activeScheduleCount >= MAX_ACTIVE_SCHEDULES) {
      abortWithError(
        new StorageError(
          'Limite de 10 cronogramas ativos atingido. Mova um cronograma para a lixeira antes de restaurar outro.',
          'SCHEDULE_LIMIT_REACHED',
        ),
      )
      return
    }

    store.put({
      ...existingSchedule,
      deletedAt: null,
      updatedAt: nextScheduleActivity(existingSchedule, new Date().toISOString()),
    } satisfies ScheduleRecord)
  }

  scheduleRequest.onsuccess = () => {
    existingSchedule = scheduleRequest.result as
      | ScheduleRecord
      | undefined
    scheduleChecked = true
    validateAndRestore()
  }

  scheduleRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível consultar o cronograma.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  schedulesRequest.onsuccess = () => {
    records = schedulesRequest.result as ScheduleRecord[]
    schedulesChecked = true
    validateAndRestore()
  }

  schedulesRequest.onerror = () => {
    abortWithError(
      new StorageError(
        'Não foi possível verificar o limite de cronogramas.',
        'TRANSACTION_FAILED',
      ),
    )
  }

  try {
    await completion
  } catch (error) {
    if (guardError) {
      throw guardError
    }

    throw error
  }
}
export async function markScheduleDeleted(
  id: string,
  deletedAt: string,
): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.schedules, 'readwrite')
  const completion = transactionResult(transaction)
  const store = transaction.objectStore(STORES.schedules)
  const request = store.get(id)

  let guardError: StorageError | null = null

  request.onsuccess = () => {
    const schedule = request.result as ScheduleRecord | undefined

    if (!schedule) {
      guardError = new StorageError(
        'O cronograma informado não existe.',
        'TRANSACTION_FAILED',
      )
      transaction.abort()
      return
    }

    if (schedule.deletedAt != null) {
      guardError = new StorageError('Este cronograma já está na lixeira.', 'SCHEDULE_DELETED')
      transaction.abort()
      return
    }
    store.put({
      ...schedule,
      deletedAt,
      updatedAt: nextScheduleActivity(schedule, deletedAt),
    } satisfies ScheduleRecord)
  }

  request.onerror = () => {
    guardError = new StorageError(
      'Não foi possível consultar o cronograma.',
      'TRANSACTION_FAILED',
    )
    transaction.abort()
  }

  try {
    await completion
  } catch (error) {
    if (guardError) {
      throw guardError
    }

    throw error
  }
}
export type TrashPurgeMode = 'schedules' | 'versions' | 'all' | 'selected'

export interface TrashSelection {
  mode: TrashPurgeMode
  schedules: TrashPurgeTarget[]
  versions: TrashPurgeTarget[]
}

export interface TrashPurgeResult { schedules: number; versions: number }

// Os alvos são instantâneos da confirmação. Nos modos coletivos, o conjunto
// da categoria deve continuar completo; na seleção manual, só os alvos escolhidos.
export async function purgeTrashSelection(selection: TrashSelection): Promise<TrashPurgeResult> {
  const request = structuredClone(selection)
  const db = await openAppDatabase()
  const tx = db.transaction([STORES.schedules, STORES.versions], 'readwrite')
  const completion = transactionResult(tx)
  const schedules = tx.objectStore(STORES.schedules)
  const versions = tx.objectStore(STORES.versions)
  let guardError: unknown
  let result: TrashPurgeResult = { schedules: 0, versions: 0 }
  const abort = (error: unknown) => { guardError = error; try { tx.abort() } catch { /* transação encerrada */ } }
  const stale = () => new StorageError('A lixeira mudou desde a confirmação. Cancele, atualize e confira os itens antes de excluir.', 'SOURCE_UNAVAILABLE')
  const scheduleRead = schedules.getAll()
  const versionRead = versions.getAll()
  let parents: ScheduleRecord[] | undefined
  let children: ScheduleVersionRecord[] | undefined
  function apply() {
    if (!parents || !children) return
    try {
      if (!['schedules', 'versions', 'all', 'selected'].includes(request.mode)) throw stale()
      if (request.mode === 'schedules' && request.versions.length || request.mode === 'versions' && request.schedules.length) throw stale()
      const byParent = new Map<string, ScheduleVersionRecord[]>()
      for (const version of children) {
        const group = byParent.get(version.scheduleId) ?? []
        group.push(version)
        byParent.set(version.scheduleId, group)
      }
      const parentMap = new Map(parents.map(parent => [parent.id, parent]))
      const scheduleIds = new Set<string>()
      const versionIds = new Set<string>()
      const versionParents = new Set<string>()
      const scheduleTargets: TrashRecord[] = []
      const versionTargets: TrashRecord[] = []
      function validate(target: TrashPurgeTarget, whole: boolean) {
        const parent = parentMap.get(target.scheduleId)
        if (!parent || (parent.deletedAt != null) !== whole || (parent.deletedAt ?? null) !== target.deletedAt || parent.updatedAt !== target.updatedAt) throw stale()
        const all = byParent.get(parent.id) ?? []
        const eligible = whole ? all : all.filter(version => version.deletedAt != null)
        const ids = new Set(target.versions.map(version => version.id))
        if (ids.size !== target.versions.length || (whole && ids.size !== eligible.length) || (!whole && ids.size === 0)) throw stale()
        const selected = eligible.filter(version => ids.has(version.id))
        if (selected.length !== ids.size || selected.some(version => !target.versions.some(prior => prior.id === version.id && prior.deletedAt === (version.deletedAt ?? null)))) throw stale()
        for (const version of selected) {
          if (versionIds.has(version.id)) throw stale()
          versionIds.add(version.id)
        }
        return { schedule: parent, versions: selected }
      }
      for (const target of request.schedules) {
        if (scheduleIds.has(target.scheduleId)) throw stale()
        scheduleIds.add(target.scheduleId)
        scheduleTargets.push(validate(target, true))
      }
      for (const target of request.versions) {
        if (scheduleIds.has(target.scheduleId) || versionParents.has(target.scheduleId)) throw stale()
        versionParents.add(target.scheduleId)
        versionTargets.push(validate(target, false))
      }
      if (request.mode === 'schedules' || request.mode === 'all') {
        if (parents.some(parent => parent.deletedAt != null && !scheduleIds.has(parent.id))) throw stale()
      }
      if (request.mode === 'versions' || request.mode === 'all') {
        if (children.some(version => parentMap.get(version.scheduleId)?.deletedAt == null && parentMap.has(version.scheduleId) && version.deletedAt != null && !versionIds.has(version.id))) throw stale()
      }
      // Nenhuma gravação antes de validar integralmente todos os alvos.
      for (const record of scheduleTargets) {
        for (const version of record.versions) versions.delete(version.id)
        schedules.delete(record.schedule.id)
      }
      for (const record of versionTargets) {
        for (const version of record.versions) versions.delete(version.id)
        schedules.put({ ...record.schedule, updatedAt: nextScheduleActivity(record.schedule, new Date().toISOString()) })
      }
      result = { schedules: scheduleTargets.length, versions: versionIds.size }
    } catch (error) { abort(error) }
  }
  scheduleRead.onsuccess = () => { parents = scheduleRead.result as ScheduleRecord[]; apply() }
  versionRead.onsuccess = () => { children = versionRead.result as ScheduleVersionRecord[]; apply() }
  try { await completion } catch (error) { throw guardError ?? error }
  return result
}

export async function deleteScheduleAndVersions(scheduleId: string, expected?: TrashPurgeTarget): Promise<void> {
  // Compatibilidade com o caminho anterior sem instantâneo explícito.
  const target = expected ?? (await getTrashContents()).deletedSchedules.filter(item => item.schedule.id === scheduleId).map(trashPurgeTarget)[0]
  if (!target) throw new StorageError('O cronograma precisa estar na lixeira para ser excluído permanentemente.', 'TRANSACTION_FAILED')
  if (target.scheduleId !== scheduleId) throw new StorageError('O cronograma não corresponde à confirmação.', 'SOURCE_UNAVAILABLE')
  await purgeTrashSelection({ mode: 'selected', schedules: [target], versions: [] })
}

export async function emptyDeletedSchedules(expected: TrashPurgeTarget[]): Promise<TrashPurgeResult> {
  return purgeTrashSelection({ mode: 'schedules', schedules: expected, versions: [] })
}
