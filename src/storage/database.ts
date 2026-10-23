
import type {
  CustomTemplateRecord,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../backup/backupSchema.ts'

const DATABASE_NAME = 'gerador-cronogramas-sonoplastia'
const DATABASE_VERSION = 2

const STORES = {
  schedules: 'schedules',
  versions: 'versions',
  customTemplates: 'customTemplates',

  drafts: 'drafts',
} as const

export interface EditableDraftRecord {
  id: string
  templateId: string
  date: string
  values: Record<string, unknown>
  removedBlockIds: string[]
  createdAt: string
  updatedAt: string
}

let databasePromise: Promise<IDBDatabase> | null = null

type StorageErrorCode =
  | 'UNAVAILABLE'
  | 'OPEN_FAILED'
  | 'TRANSACTION_FAILED'
  | 'FINALIZED_VERSION'
  | 'SCHEDULE_DELETED'
  | 'VERSION_EXISTS'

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
        store.createIndex('status', 'status')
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

export async function saveDraft(
  schedule: ScheduleRecord,
  version: ScheduleVersionRecord,
): Promise<void> {
  if (version.scheduleId !== schedule.id) {
    throw new StorageError(
      'A versão não pertence ao cronograma informado.',
      'TRANSACTION_FAILED',
    )
  }

  if (version.status !== 'draft') {
    throw new StorageError(
      'Esta operação só pode gravar versões em rascunho.',
      'FINALIZED_VERSION',
    )
  }

  if (schedule.deletedAt !== null) {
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
  let versionChecked = false
  let existingSchedule: ScheduleRecord | undefined
  let existingVersion: ScheduleVersionRecord | undefined

  const abortWithError = (error: StorageError) => {
    guardError = error

    try {
      transaction.abort()
    } catch {
      // A transação já pode ter sido encerrada.
    }
  }

  const validateAndSave = () => {
    if (!scheduleChecked || !versionChecked || guardError) {
      return
    }

    if (existingSchedule && existingSchedule.deletedAt !== null) {
      abortWithError(
        new StorageError(
          'Este cronograma está na lixeira. Restaure-o antes de salvar.',
          'SCHEDULE_DELETED',
        ),
      )
      return
    }

    if (existingVersion?.status === 'finalized') {
      abortWithError(
        new StorageError(
          'Uma versão finalizada não pode ser sobrescrita.',
          'FINALIZED_VERSION',
        ),
      )
      return
    }

    if (
      existingVersion &&
      existingVersion.scheduleId !== schedule.id
    ) {
      abortWithError(
        new StorageError(
          'O identificador da versão já pertence a outro cronograma.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    schedules.put(schedule)
    versions.put(version)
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
): Promise<void> {
  if (version.scheduleId !== scheduleId) {
    throw new StorageError(
      'A versão não pertence ao cronograma informado.',
      'TRANSACTION_FAILED',
    )
  }

  if (version.status !== 'draft' || version.finalizedAt !== null) {
    throw new StorageError(
      'Uma nova versão deve começar como rascunho.',
      'FINALIZED_VERSION',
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
    if (!scheduleChecked || !versionChecked || guardError) return

    if (!existingSchedule) {
      abortWithError(
        new StorageError(
          'O cronograma informado não existe.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    if (existingSchedule.deletedAt !== null) {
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

    schedules.put({
      ...existingSchedule,
      updatedAt: version.createdAt,
    })

    versions.add(version)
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
    : records.filter((record) => record.deletedAt === null)

  return visibleRecords.sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )
}

export async function getScheduleVersions(
  scheduleId: string,
): Promise<ScheduleVersionRecord[]> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.versions, 'readonly')
  const index = transaction
    .objectStore(STORES.versions)
    .index('scheduleId')

  const versions = (await requestResult(
    index.getAll(scheduleId),
  )) as ScheduleVersionRecord[]

  return versions.sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  )
}

export async function saveEditableDraft(
  draft: EditableDraftRecord,
): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(STORES.drafts, 'readwrite')
  const completion = transactionResult(transaction)

  transaction.objectStore(STORES.drafts).put(draft)

  await completion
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
  const database = await openAppDatabase()
  const transaction = database.transaction(
    STORES.customTemplates,
    'readwrite',
  )
  const completion = transactionResult(transaction)

  transaction.objectStore(STORES.customTemplates).put(template)

  await completion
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

    store.put({
      ...schedule,
      deletedAt,
      updatedAt: deletedAt,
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
// Exclui permanentemente um cronograma e todas as suas versões na mesma transação.
export async function deleteScheduleAndVersions(
  scheduleId: string,
): Promise<void> {
  const database = await openAppDatabase()
  const transaction = database.transaction(
    [STORES.schedules, STORES.versions],
    'readwrite',
  )
  const completion = transactionResult(transaction)
  const schedules = transaction.objectStore(STORES.schedules)
  const versions = transaction.objectStore(STORES.versions)

  let guardError: StorageError | null = null

  const abortWithError = (error: StorageError) => {
    guardError = error
    try {
      transaction.abort()
    } catch {
      // A transação pode já ter sido encerrada.
    }
  }

  const scheduleRequest = schedules.get(scheduleId)

  scheduleRequest.onsuccess = () => {
    if (!scheduleRequest.result) {
      abortWithError(
        new StorageError(
          'O cronograma informado não existe.',
          'TRANSACTION_FAILED',
        ),
      )
      return
    }

    schedules.delete(scheduleId)

    const cursorRequest = versions
      .index('scheduleId')
      .openCursor(IDBKeyRange.only(scheduleId))

    cursorRequest.onsuccess = () => {
      const cursor = cursorRequest.result
      if (!cursor) return

      cursor.delete()
      cursor.continue()
    }

    cursorRequest.onerror = () => {
      abortWithError(
        new StorageError(
          'Não foi possível excluir todas as versões do cronograma.',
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

  try {
    await completion
  } catch (error) {
    if (guardError) throw guardError
    throw error
  }
}
