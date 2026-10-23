
import 'fake-indexeddb/auto'

import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

import {
  closeAppDatabase,
  createScheduleVersion,
  getCustomTemplates,
  getSchedule,
  getSchedules,
  getScheduleVersions,
  markScheduleDeleted,
  openAppDatabase,
  saveCustomTemplate,
  saveDraft,
  StorageError,
  deleteEditableDraft,
  getEditableDraft,
  getEditableDraftsForTemplate,
} from '../../src/storage/database.ts'

import type {
  CustomTemplateRecord,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../../src/backup/backupSchema.ts'


import type { EditableDraftRecord } from '../../src/storage/database.ts'

const DATABASE_NAME = 'gerador-cronogramas-sonoplastia'

function createSchedule(
  overrides: Partial<ScheduleRecord> = {},
): ScheduleRecord {
  return {
    id: 'schedule-1',
    name: 'Cronograma de sábado',
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
    deletedAt: null,
    ...overrides,
  }
}

function createVersion(
  overrides: Partial<ScheduleVersionRecord> = {},
): ScheduleVersionRecord {
  return {
    id: 'version-1',
    scheduleId: 'schedule-1',
    date: '2026-10-24',
    status: 'draft',
    content: {
      mode: 'visual',
      templateId: 'saturday',
      values: {},
      removedBlockIds: [],
    },
    sourceTemplateId: 'saturday',
    createdAt: '2026-10-22T12:00:00.000Z',
    finalizedAt: null,
    ...overrides,
  }
}

function deleteDatabase(): Promise<void> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.deleteDatabase(DATABASE_NAME)

    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)
    request.onblocked = () =>
      reject(new Error('A exclusão do banco de teste foi bloqueada.'))
  })
}

beforeEach(async () => {
  await closeAppDatabase()
  await deleteDatabase()
})

test('abre o banco e cria os quatro armazenamentos esperados', async () => {
  const database = await openAppDatabase()

  assert.equal(database.objectStoreNames.contains('schedules'), true)
  assert.equal(database.objectStoreNames.contains('versions'), true)
  assert.equal(database.objectStoreNames.contains('customTemplates'), true)
  assert.equal(database.objectStoreNames.contains('drafts'), true)
})

test('salva e recupera um cronograma com sua versão em rascunho', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)

  assert.deepEqual(await getSchedule(schedule.id), schedule)
  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
})

test('atualiza um rascunho existente sem criar outra versão', async () => {
  const schedule = createSchedule()
  const firstVersion = createVersion()

  await saveDraft(schedule, firstVersion)

  const updatedSchedule = createSchedule({
    updatedAt: '2026-10-22T12:05:00.000Z',
  })
  const updatedVersion = createVersion({
    content: {
      mode: 'free-text',
      text: 'Cronograma atualizado',
    },
  })

  await saveDraft(updatedSchedule, updatedVersion)

  assert.deepEqual(await getSchedule(schedule.id), updatedSchedule)
  assert.deepEqual(await getScheduleVersions(schedule.id), [updatedVersion])
})


test('cria uma versão independente sem sobrescrever a anterior', async () => {
  const schedule = createSchedule()
  const originalVersion = createVersion()

  await saveDraft(schedule, originalVersion)

  const newVersion = createVersion({
    id: 'version-2',
    createdAt: '2026-10-22T13:00:00.000Z',
    content: {
      mode: 'visual',
      templateId: 'saturday',
      values: { conductor: 'Novo responsável' },
      removedBlockIds: [],
    },
  })

  await createScheduleVersion(schedule.id, newVersion)

  const versions = await getScheduleVersions(schedule.id)

  assert.equal(versions.length, 2)
  assert.deepEqual(
    versions.find((version) => version.id === originalVersion.id),
    originalVersion,
  )
  assert.deepEqual(
    versions.find((version) => version.id === newVersion.id),
    newVersion,
  )
  assert.equal(
    (await getSchedule(schedule.id))?.updatedAt,
    newVersion.createdAt,
  )
})

test('rejeita um identificador já usado ao criar uma nova versão', async () => {
  const schedule = createSchedule()
  const originalVersion = createVersion()

  await saveDraft(schedule, originalVersion)

  await assert.rejects(
    createScheduleVersion(schedule.id, originalVersion),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'VERSION_EXISTS',
  )

  assert.deepEqual(
    await getScheduleVersions(schedule.id),
    [originalVersion],
  )
})

test('rejeita a gravação de versão que não pertence ao cronograma', async () => {
  await assert.rejects(
    saveDraft(
      createSchedule(),
      createVersion({ scheduleId: 'another-schedule' }),
    ),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'TRANSACTION_FAILED',
  )
})

test('rejeita a gravação de uma versão não identificada como rascunho', async () => {
  await assert.rejects(
    saveDraft(
      createSchedule(),
      createVersion({
        status: 'finalized',
        finalizedAt: '2026-10-22T13:00:00.000Z',
      }),
    ),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'FINALIZED_VERSION',
  )
})

test('não sobrescreve uma versão já finalizada', async () => {
  const schedule = createSchedule()
  const finalizedVersion = createVersion({
    status: 'finalized',
    finalizedAt: '2026-10-22T13:00:00.000Z',
  })

  const database = await openAppDatabase()
  const transaction = database.transaction('versions', 'readwrite')

  transaction.objectStore('versions').put(finalizedVersion)

  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

    await assert.rejects(
    saveDraft(
      schedule,
      createVersion({
        content: {
          mode: 'free-text',
          text: 'Tentativa de sobrescrita',
        },
      }),
    ),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'FINALIZED_VERSION',
  )

  assert.deepEqual(
    await getScheduleVersions(schedule.id),
    [finalizedVersion],
  )
})

test('lista cronogramas sem os excluídos por padrão', async () => {
  const database = await openAppDatabase()
  const transaction = database.transaction('schedules', 'readwrite')

  transaction.objectStore('schedules').put(createSchedule())
  transaction.objectStore('schedules').put(
    createSchedule({
      id: 'schedule-deleted',
      name: 'Cronograma na lixeira',
      deletedAt: '2026-10-22T14:00:00.000Z',
    }),
  )

  await new Promise<void>((resolve, reject) => {
    transaction.oncomplete = () => resolve()
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

  assert.deepEqual(
    (await getSchedules()).map((schedule) => schedule.id),
    ['schedule-1'],
  )

  assert.equal((await getSchedules({ includeDeleted: true })).length, 2)
})

test('move um cronograma para a lixeira sem apagar suas versões', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)
  await markScheduleDeleted(
    schedule.id,
    '2026-10-22T15:00:00.000Z',
  )

  const deletedSchedule = await getSchedule(schedule.id)

  assert.equal(
    deletedSchedule?.deletedAt,
    '2026-10-22T15:00:00.000Z',
  )
  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
  assert.deepEqual(await getSchedules(), [])
  assert.equal((await getSchedules({ includeDeleted: true })).length, 1)
})

test('rejeita mover para a lixeira um cronograma inexistente', async () => {
  await assert.rejects(
    markScheduleDeleted(
      'missing-schedule',
      '2026-10-22T15:00:00.000Z',
    ),
  )
})

test('salva e lista modelos personalizados', async () => {
  const template: CustomTemplateRecord = {
    id: 'custom-1',
    name: 'Modelo personalizado',
    description: 'Modelo de teste',
    definition: { blocks: [] },
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
  }

  await saveCustomTemplate(template)

  assert.deepEqual(await getCustomTemplates(), [template])
})

test('impede que uma gravação atrasada restaure um cronograma excluído', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)

  const deletionTimestamp = '2026-10-22T15:00:00.000Z'

  await markScheduleDeleted(schedule.id, deletionTimestamp)

  const staleSchedule = createSchedule({
    updatedAt: '2026-10-22T15:05:00.000Z',
    deletedAt: null,
  })

  const staleVersion = createVersion({
    content: {
      mode: 'free-text',
      text: 'Gravação atrasada',
    },
  })

  await assert.rejects(
    saveDraft(staleSchedule, staleVersion),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'SCHEDULE_DELETED',
  )

  const storedSchedule = await getSchedule(schedule.id)

  assert.equal(storedSchedule?.deletedAt, deletionTimestamp)
  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
  assert.deepEqual(await getSchedules(), [])
})

// --- Testes do armazenamento de rascunhos editáveis ---

function createEditableDraft(
  overrides: Partial<EditableDraftRecord> = {},
): EditableDraftRecord {
  return {
    id: 'saturday-2026-10-24',
    templateId: 'saturday',
    date: '2026-10-24',
    values: { conductor: 'Responsável inicial' },
    removedBlockIds: [],
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
    ...overrides,
  }
}

test('salva e recupera um rascunho editável sem criar uma versão histórica', async () => {
  const draft = createEditableDraft()

  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  await saveEditableDraft(draft)

  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.deepEqual(await getScheduleVersions('schedule-1'), [])
})

test('atualiza um rascunho editável mantendo seu identificador', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')

  const original = createEditableDraft()
  await saveEditableDraft(original)

  const updated = createEditableDraft({
    updatedAt: '2026-10-22T13:00:00.000Z',
    values: { conductor: 'Responsável atualizado' },
  })
  await saveEditableDraft(updated)

  assert.deepEqual(await getEditableDraft(original.id), updated)
  assert.equal(
    (await getEditableDraftsForTemplate('saturday')).length,
    1,
  )
})

test('lista os rascunhos de um modelo do mais recente para o mais antigo', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')

  const older = createEditableDraft({
    id: 'saturday-2026-10-24',
    updatedAt: '2026-10-22T12:00:00.000Z',
  })
  const newer = createEditableDraft({
    id: 'saturday-2026-10-31',
    date: '2026-10-31',
    updatedAt: '2026-10-22T14:00:00.000Z',
  })
  const otherTemplate = createEditableDraft({
    id: 'sunday-2026-10-25',
    templateId: 'sunday',
    date: '2026-10-25',
    updatedAt: '2026-10-22T15:00:00.000Z',
  })

  await saveEditableDraft(older)
  await saveEditableDraft(newer)
  await saveEditableDraft(otherTemplate)

  assert.deepEqual(
    (await getEditableDraftsForTemplate('saturday')).map((draft) => draft.id),
    [newer.id, older.id],
  )
})

test('exclui somente o rascunho editável solicitado', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')

  const first = createEditableDraft()
  const second = createEditableDraft({
    id: 'saturday-2026-10-31',
    date: '2026-10-31',
  })

  await saveEditableDraft(first)
  await saveEditableDraft(second)
  await deleteEditableDraft(first.id)

  assert.equal(await getEditableDraft(first.id), undefined)
  assert.deepEqual(await getEditableDraft(second.id), second)
})

test('migra o banco da versão 1 para a 2 sem perder registros existentes', async () => {
  const legacySchedule = createSchedule()
  const legacyVersion = createVersion()
  const legacyTemplate: CustomTemplateRecord = {
    id: 'legacy-template',
    name: 'Modelo legado',
    description: 'Criado antes da migração',
    definition: { blocks: [] },
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
  }

  const legacyDatabase = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)

    request.onupgradeneeded = () => {
      const database = request.result

      const schedules = database.createObjectStore('schedules', {
        keyPath: 'id',
      })
      schedules.createIndex('updatedAt', 'updatedAt', { unique: false })
      schedules.createIndex('deletedAt', 'deletedAt', { unique: false })

      const versions = database.createObjectStore('versions', {
        keyPath: 'id',
      })
      versions.createIndex('scheduleId', 'scheduleId', { unique: false })
      versions.createIndex('createdAt', 'createdAt', { unique: false })
      versions.createIndex('status', 'status', { unique: false })

      const templates = database.createObjectStore('customTemplates', {
        keyPath: 'id',
      })
      templates.createIndex('updatedAt', 'updatedAt', { unique: false })
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

  await new Promise<void>((resolve, reject) => {
    const transaction = legacyDatabase.transaction(
      ['schedules', 'versions', 'customTemplates'],
      'readwrite',
    )

    transaction.objectStore('schedules').put(legacySchedule)
    transaction.objectStore('versions').put(legacyVersion)
    transaction.objectStore('customTemplates').put(legacyTemplate)

    transaction.oncomplete = () => {
      legacyDatabase.close()
      resolve()
    }
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

  const migratedDatabase = await openAppDatabase()

  assert.equal(migratedDatabase.version, 2)
  assert.equal(migratedDatabase.objectStoreNames.contains('drafts'), true)
  assert.deepEqual(await getSchedule(legacySchedule.id), legacySchedule)
  assert.deepEqual(
    await getScheduleVersions(legacySchedule.id),
    [legacyVersion],
  )
  assert.deepEqual(await getCustomTemplates(), [legacyTemplate])
})
