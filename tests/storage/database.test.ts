
import 'fake-indexeddb/auto'

import assert from 'node:assert/strict'
import { beforeEach, test } from 'node:test'

import {
  closeAppDatabase,
  createScheduleVersion,
  duplicateSchedule,
  getTrashContents,
  trashPurgeTarget,
  emptyDeletedSchedules,
  getHomeActivity,
  saveEditableDraft,
  getEditableDrafts,
  draftRecoveryIssue,
  recoverEditableDraft,
  purgeTrashSelection,
  getCustomTemplates,
  getCustomTemplate,
  saveManagedCustomTemplate,
  deleteManagedCustomTemplate,
  getSchedule,
  getSchedules,
  getScheduleVersions,
  markScheduleDeleted,
  markVersionDeleted,
  restoreSchedule,
  openAppDatabase,
  saveCustomTemplate,
  saveDraft,
  StorageError,
  deleteEditableDraft,
  deleteScheduleAndVersions,
  getEditableDraft,
  getEditableDraftsForTemplate,
} from '../../src/storage/database.ts'

import type {
  CustomTemplateRecord,
  ScheduleRecord,
  ScheduleVersionRecord,
} from '../../src/backup/backupSchema.ts'


import type { EditableDraftRecord } from '../../src/backup/backupSchema.ts'
import { BACKUP_FORMAT, BACKUP_FORMAT_VERSION, BACKUP_SCHEMA_VERSION } from '../../src/backup/backupSchema.ts'
import { validateBackupDocument } from '../../src/backup/backupValidator.ts'
import { createBackupDocument } from '../../src/backup/exportBackup.ts'
import { createEncryptedBackupDownload } from '../../src/backup/exportEncryptedBackup.ts'
import { decryptBackup } from '../../src/backup/crypto.ts'
import { importBackupJson, MAX_BACKUP_JSON_BYTES, BackupImportError } from '../../src/backup/importBackup.ts'
import type { BackupConflictChoices } from '../../src/backup/resolveBackupConflicts.ts'
import { analyzeBackupDocument, analyzeBackupJson } from '../../src/backup/analyzeBackup.ts'
import { backupConflictKey, prepareBackupResolution, describeBackupDifference } from '../../src/backup/resolveBackupConflicts.ts'
import { captureTemplateSnapshot, legacyOfficialSnapshot, normalizeVisualSnapshot } from '../../src/templates/templateSnapshot.ts'
import { createBlock, createEmptyTemplate, makeCustomTemplateRecord } from '../../src/templates/customTemplates.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import { formatWhatsAppSchedule } from '../../src/formatter/whatsappFormatter.ts'

import { filterHistory, historyDateLabel, historyTypeOptions, type ScheduleListItem } from '../../src/storage/historyList.ts'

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
  const version: ScheduleVersionRecord = {
    id: 'version-1',
    scheduleId: 'schedule-1',
    date: '2026-10-24',
    content: {
      mode: 'visual',
      templateId: 'saturday',
      values: {},
      removedBlockIds: [],
    },
    sourceTemplateId: 'saturday',
    createdAt: '2026-10-22T12:00:00.000Z',
    deletedAt: null,
    ...overrides,
  }
  if (version.content.mode === 'visual') version.content = normalizeVisualSnapshot(version.content, true)
  return version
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

test('impede a exclusão permanente de um cronograma ativo', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)

  await assert.rejects(
    deleteScheduleAndVersions(schedule.id),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'TRANSACTION_FAILED',
  )

  assert.deepEqual(await getSchedule(schedule.id), schedule)
  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
})

test('exclui permanentemente um cronograma da lixeira e todas as suas versões', async () => {
  const schedule = createSchedule()
  const firstVersion = createVersion()
  const secondVersion = createVersion({
    id: 'version-2',
    createdAt: '2026-10-22T13:00:00.000Z',
  })

  await saveDraft(schedule, firstVersion)
  await createScheduleVersion(schedule.id, secondVersion)

  await markVersionDeleted(firstVersion.id, '2026-10-22T16:00:00.000Z')
  await markScheduleDeleted(schedule.id, '2026-10-22T17:00:00.000Z')

  await deleteScheduleAndVersions(schedule.id)

  assert.equal(await getSchedule(schedule.id), undefined)
  assert.deepEqual(
    await getScheduleVersions(schedule.id, { includeDeleted: true }),
    [],
  )
})

test('mantém a proteção contra exclusão de cronograma inexistente', async () => {
  await assert.rejects(
    deleteScheduleAndVersions('cronograma-inexistente'),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'TRANSACTION_FAILED',
  )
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

test('rejeita sobrescrita de versão histórica e preserva cronograma', async () => {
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

  await assert.rejects(saveDraft(updatedSchedule, updatedVersion), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_EXISTS')

  assert.deepEqual(await getSchedule(schedule.id), schedule)
  assert.deepEqual(await getScheduleVersions(schedule.id), [firstVersion])
})


test('rejeita sobrescrita de versão mesmo quando há 10 versões ativas', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())

  for (let index = 2; index <= 10; index++) {
    await createScheduleVersion(
      schedule.id,
      createVersion({
        id: `version-${index}`,
        createdAt: `2026-10-22T12:${String(index).padStart(2, '0')}:00.000Z`,
      }),
    )
  }

  const updatedVersion = createVersion({
    content: {
      mode: 'free-text',
      text: 'Tentativa de sobrescrita no limite',
    },
  })

  await assert.rejects(saveDraft(schedule, updatedVersion), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_EXISTS')

  const versions = await getScheduleVersions(schedule.id)
  assert.equal(versions.length, 10)
  assert.deepEqual(versions.find(version => version.id === updatedVersion.id), createVersion())
})

test('bloqueia a criacao da 11a versao ativa por saveDraft', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())

  for (let index = 2; index <= 10; index++) {
    await createScheduleVersion(
      schedule.id,
      createVersion({
        id: `version-${index}`,
        createdAt: `2026-10-22T12:${String(index).padStart(2, '0')}:00.000Z`,
      }),
    )
  }

  const eleventhVersion = createVersion({ id: 'version-11' })

  await assert.rejects(
    saveDraft(schedule, eleventhVersion),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'VERSION_LIMIT_REACHED',
  )

  assert.equal((await getScheduleVersions(schedule.id)).length, 10)
})

test('permite nova versao quando uma das 10 anteriores esta na lixeira', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())

  for (let index = 2; index <= 10; index++) {
    await createScheduleVersion(
      schedule.id,
      createVersion({
        id: `version-${index}`,
        createdAt: `2026-10-22T12:${String(index).padStart(2, '0')}:00.000Z`,
      }),
    )
  }

  await markVersionDeleted('version-10', '2026-10-23T12:00:00.000Z')

  const newVersion = createVersion({ id: 'version-11' })
  await saveDraft(schedule, newVersion)

  const versions = await getScheduleVersions(schedule.id, {
    includeDeleted: true,
  })
  assert.equal(versions.length, 11)
  assert.equal(
    versions.filter(
      (version) => version.deletedAt === null || version.deletedAt === undefined,
    ).length,
    10,
  )
  assert.equal(
    versions.find((version) => version.id === 'version-10')?.deletedAt,
    '2026-10-23T12:00:00.000Z',
  )
  assert.ok(versions.some((version) => version.id === newVersion.id))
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

test('rejeita a gravação de versão que não pertence ao cronograma', async () => {
  const schedule = createSchedule()
  const version = createVersion({ scheduleId: 'outro-cronograma' })

  await saveDraft(schedule, createVersion())

  await assert.rejects(
    createScheduleVersion(schedule.id, version),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'TRANSACTION_FAILED',
  )

  assert.deepEqual(
    await getScheduleVersions(schedule.id),
    [createVersion()],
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

test('rejeita sobrescrita de versão por saveDraft sem modificar metadados', async () => {
  const schedule = createSchedule()
  const originalVersion = createVersion()

  await saveDraft(schedule, originalVersion)

  const updatedVersion = createVersion({
    content: {
      mode: 'free-text',
      text: 'Atualização de versão existente',
    },
  })

  await assert.rejects(saveDraft(
    createSchedule({ updatedAt: '2026-10-22T13:00:00.000Z' }), updatedVersion,
  ), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_EXISTS')

  assert.deepEqual(await getScheduleVersions(schedule.id), [originalVersion])
  assert.deepEqual(await getSchedule(schedule.id), schedule)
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


test('restaura um cronograma da lixeira', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)
  await markScheduleDeleted(
    schedule.id,
    '2026-10-22T15:00:00.000Z',
  )

  await restoreSchedule(schedule.id)

  const restoredSchedule = await getSchedule(schedule.id)

  assert.equal(restoredSchedule?.deletedAt, null)
  assert.ok(
    restoredSchedule?.updatedAt &&
    !Number.isNaN(Date.parse(restoredSchedule.updatedAt)),
  )
  assert.notEqual(
    restoredSchedule?.updatedAt,
    '2026-10-22T15:00:00.000Z',
  )
  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
})

test('rejeita restaurar um cronograma inexistente', async () => {
  await assert.rejects(
    restoreSchedule('missing-schedule'),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'TRANSACTION_FAILED',
  )
})

test('rejeita restaurar cronograma quando o limite de ativos foi atingido', async () => {
  const targetSchedule = createSchedule({
    id: 'restore-target',
    name: 'Cronograma na lixeira',
  })
  const targetVersion = createVersion({
    id: 'restore-target-version',
    scheduleId: targetSchedule.id,
  })

  await saveDraft(targetSchedule, targetVersion)
  await markScheduleDeleted(
    targetSchedule.id,
    '2026-10-22T15:00:00.000Z',
  )

  for (let index = 1; index <= 10; index += 1) {
    const scheduleId = 'active-' + index

    await saveDraft(
      createSchedule({
        id: scheduleId,
        name: 'Cronograma ativo ' + index,
      }),
      createVersion({
        id: 'version-active-' + index,
        scheduleId,
      }),
    )
  }

  assert.equal((await getSchedules()).length, 10)

  await assert.rejects(
    restoreSchedule(targetSchedule.id),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'SCHEDULE_LIMIT_REACHED',
  )

  assert.equal(
    (await getSchedule(targetSchedule.id))?.deletedAt,
    '2026-10-22T15:00:00.000Z',
  )
  assert.equal((await getSchedules()).length, 10)
})

test('restaurar cronograma não restaura suas versões que estão na lixeira', async () => {
  const { markVersionDeleted } =
    await import('../../src/storage/database.ts')

  const schedule = createSchedule()
  const version = createVersion()
  const versionDeletionTimestamp = '2026-10-22T16:00:00.000Z'

  await saveDraft(schedule, version)
  await markVersionDeleted(version.id, versionDeletionTimestamp)
  await markScheduleDeleted(
    schedule.id,
    '2026-10-22T17:00:00.000Z',
  )

  await restoreSchedule(schedule.id)

  assert.equal((await getSchedule(schedule.id))?.deletedAt, null)
  assert.deepEqual(await getScheduleVersions(schedule.id), [])
  assert.deepEqual(
    await getScheduleVersions(schedule.id, { includeDeleted: true }),
    [{ ...version, deletedAt: versionDeletionTimestamp }],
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


test('move um rascunho de versao para a lixeira e permite restaura-lo', async () => {
  const { markVersionDeleted, restoreScheduleVersion } =
    await import('../../src/storage/database.ts')

  const schedule = createSchedule()
  const version = createVersion()
  await saveDraft(schedule, version)

  await markVersionDeleted(version.id, '2026-10-22T16:00:00.000Z')

  assert.deepEqual(await getScheduleVersions(schedule.id), [])
  assert.equal(
    (await getScheduleVersions(schedule.id, { includeDeleted: true }))[0]
      ?.deletedAt,
    '2026-10-22T16:00:00.000Z',
  )

  await restoreScheduleVersion(version.id)

  assert.deepEqual(await getScheduleVersions(schedule.id), [version])
})

test('permite mover qualquer versão individual para a lixeira', async () => {
  const schedule = createSchedule()
  const version = createVersion()

  await saveDraft(schedule, version)
  await markVersionDeleted(version.id, '2026-10-22T16:00:00.000Z')

  assert.deepEqual(await getScheduleVersions(schedule.id), [])
  assert.deepEqual(
    await getScheduleVersions(schedule.id, { includeDeleted: true }),
    [{ ...version, deletedAt: '2026-10-22T16:00:00.000Z' }],
  )
})
test('impede restaurar versao enquanto seu cronograma estiver na lixeira', async () => {
  const { markVersionDeleted, restoreScheduleVersion } =
    await import('../../src/storage/database.ts')

  const schedule = createSchedule()
  const version = createVersion()
  await saveDraft(schedule, version)

  await markVersionDeleted(version.id, '2026-10-22T16:00:00.000Z')
  await markScheduleDeleted(schedule.id, '2026-10-22T17:00:00.000Z')

  await assert.rejects(
    restoreScheduleVersion(version.id),
    (error: unknown) =>
      error instanceof StorageError &&
      error.code === 'SCHEDULE_DELETED',
  )

  assert.deepEqual(
    await getScheduleVersions(schedule.id, { includeDeleted: true }),
    [{ ...version, deletedAt: '2026-10-22T16:00:00.000Z' }],
  )
})

// --- Testes do armazenamento de rascunhos editáveis ---

function createEditableDraft(
  overrides: Partial<EditableDraftRecord> = {},
): EditableDraftRecord {
  const draft: EditableDraftRecord = {
    id: 'saturday-2026-10-24',
    templateId: 'saturday',
    date: '2026-10-24',
    contents: {
      visual: {
        mode: 'visual',
        templateId: 'saturday',
        values: { conductor: 'Responsável inicial' },
        removedBlockIds: [],
      },
      freeText: null,
    },
    activeMode: 'visual',
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
    ...overrides,
  }
  if (draft.contents.visual) draft.contents.visual = normalizeVisualSnapshot(draft.contents.visual, true)
  return draft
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
    contents: {
      visual: {
        mode: 'visual',
        templateId: 'saturday',
        values: { conductor: 'Responsável atualizado' },
        removedBlockIds: [],
      },
      freeText: null,
    },
  })
  await saveEditableDraft(updated, original.updatedAt)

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

test('migra o banco da versão 2 para a 6 sem perder registros e remove campos legados', async () => {
  const legacySchedule = createSchedule()
  const expectedVersion = createVersion()
  const legacyVersion = {
    ...expectedVersion,
    content: { ...expectedVersion.content },
    status: 'finalized',
    finalizedAt: '2026-10-22T13:00:00.000Z',
  }
  if (legacyVersion.content.mode === 'visual') delete legacyVersion.content.templateSnapshot
  const legacyDraft = {
    id: 'saturday-2026-10-24',
    templateId: 'saturday',
    date: '2026-10-24',
    values: { conductor: 'Responsável inicial' },
    removedBlockIds: [],
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
  }

  const expectedMigratedDraft = {
    id: legacyDraft.id,
    templateId: 'saturday',
    date: legacyDraft.date,
    contents: {
      visual: {
        mode: 'visual',
        templateId: 'saturday',
        values: { conductor: 'Responsável inicial' },
        removedBlockIds: [],
        templateSnapshot: legacyOfficialSnapshot('saturday'),
        freeTextBlocks: [],
      },
      freeText: null,
    },
    activeMode: 'visual',
    createdAt: legacyDraft.createdAt,
    updatedAt: legacyDraft.updatedAt,
  }

  const legacyTemplate: CustomTemplateRecord = {
    id: 'legacy-template',
    name: 'Modelo legado',
    description: 'Criado antes da migração',
    definition: { blocks: [] },
    createdAt: '2026-10-22T12:00:00.000Z',
    updatedAt: '2026-10-22T12:00:00.000Z',
  }

  const legacyDatabase = await new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 2)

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

      const drafts = database.createObjectStore('drafts', {
        keyPath: 'id',
      })
      drafts.createIndex('templateId', 'templateId', { unique: false })
      drafts.createIndex('updatedAt', 'updatedAt', { unique: false })
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })

  await new Promise<void>((resolve, reject) => {
    const transaction = legacyDatabase.transaction(
      ['schedules', 'versions', 'customTemplates', 'drafts'],
      'readwrite',
    )

    transaction.objectStore('schedules').put(legacySchedule)
    transaction.objectStore('versions').put(legacyVersion)
    transaction.objectStore('customTemplates').put(legacyTemplate)
    transaction.objectStore('drafts').put(legacyDraft)

    transaction.oncomplete = () => {
      legacyDatabase.close()
      resolve()
    }
    transaction.onerror = () => reject(transaction.error)
    transaction.onabort = () => reject(transaction.error)
  })

  const migratedDatabase = await openAppDatabase()

  assert.equal(migratedDatabase.version, 6)
  assert.equal(migratedDatabase.objectStoreNames.contains('drafts'), true)
  assert.equal(
    migratedDatabase
      .transaction('versions')
      .objectStore('versions')
      .indexNames.contains('status'),
    false,
  )

  assert.deepEqual(await getSchedule(legacySchedule.id), legacySchedule)
  assert.deepEqual(
    await getScheduleVersions(legacySchedule.id),
    [expectedVersion],
  )
  assert.deepEqual(await getCustomTemplates(), [legacyTemplate])
  assert.deepEqual(await getEditableDraft(legacyDraft.id), expectedMigratedDraft)

  const migratedVersion = await new Promise<Record<string, unknown>>(
    (resolve, reject) => {
      const transaction = migratedDatabase.transaction('versions', 'readonly')
      const request = transaction.objectStore('versions').get(expectedVersion.id)

      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(request.error)
    },
  )

  assert.equal('status' in migratedVersion, false)
  assert.equal('finalizedAt' in migratedVersion, false)

  migratedDatabase.close()
})

test('mantém snapshots de versões e rascunhos após atualização do modelo personalizado', async () => {
  const snapshot = captureTemplateSnapshot({ id: 'custom-snapshot', name: 'Original', description: '', blocks: [{ id: 'a', title: 'Original', kind: 'text', required: true }] })
  const schedule = createSchedule()
  const version = createVersion({ content: { mode: 'visual', templateId: snapshot.id, values: { a: 'Valor' }, removedBlockIds: [], templateSnapshot: snapshot }, sourceTemplateId: snapshot.id })
  await saveDraft(schedule, version)
  const draft = createEditableDraft({ templateId: snapshot.id, contents: { visual: version.content.mode === 'visual' ? version.content : null, freeText: { mode: 'free-text', text: 'Texto preservado' } } })
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  await saveEditableDraft(draft)
  snapshot.blocks[0].title = 'Novo título'
  await saveCustomTemplate({ id: snapshot.id, name: 'Atualizado', description: '', definition: { blocks: snapshot.blocks }, createdAt: schedule.createdAt, updatedAt: schedule.updatedAt })
  await closeAppDatabase()
  const stored = (await getScheduleVersions(schedule.id))[0]
  assert.equal(stored.content.mode, 'visual')
  if (stored.content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  assert.equal(stored.content.templateSnapshot?.blocks[0].title, 'Original')
  assert.equal((await getEditableDraft(draft.id))?.contents.visual?.templateSnapshot?.blocks[0].title, 'Original')
  assert.equal((await getEditableDraft(draft.id))?.contents.freeText?.text, 'Texto preservado')
  await markVersionDeleted(stored.id, '2026-10-23T12:00:00.000Z')
  const { restoreScheduleVersion } = await import('../../src/storage/database.ts')
  await restoreScheduleVersion(stored.id)
  assert.deepEqual((await getScheduleVersions(schedule.id))[0].content, stored.content)
})

test('migra v4 para v6 sem substituir modelo personalizado legado por definição atual', async () => {
  const schedule = createSchedule()
  const official = createVersion()
  if (official.content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  delete official.content.templateSnapshot
  const custom: ScheduleVersionRecord = { ...official, id: 'custom-legacy', sourceTemplateId: 'custom-legacy', content: { mode: 'visual', templateId: 'custom-legacy', values: { a: 'Preservado' }, removedBlockIds: [] } }
  const draft = createEditableDraft()
  if (draft.contents.visual) delete draft.contents.visual.templateSnapshot
  const oldDb = await new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open(DATABASE_NAME, 4)
    req.onupgradeneeded = () => {
      const db = req.result
      const schedules = db.createObjectStore('schedules', { keyPath: 'id' })
      schedules.createIndex('updatedAt', 'updatedAt')
      schedules.createIndex('deletedAt', 'deletedAt')
      const versions = db.createObjectStore('versions', { keyPath: 'id' })
      versions.createIndex('scheduleId', 'scheduleId')
      versions.createIndex('createdAt', 'createdAt')
      const drafts = db.createObjectStore('drafts', { keyPath: 'id' })
      drafts.createIndex('templateId', 'templateId')
      drafts.createIndex('updatedAt', 'updatedAt')
      db.createObjectStore('customTemplates', { keyPath: 'id' }).createIndex('updatedAt', 'updatedAt')
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error)
  })
  await new Promise<void>((resolve, reject) => {
    const tx = oldDb.transaction(['schedules', 'versions', 'drafts', 'customTemplates'], 'readwrite')
    tx.objectStore('schedules').put(schedule)
    tx.objectStore('versions').put(official)
    tx.objectStore('versions').put(custom)
    tx.objectStore('drafts').put(draft)
    tx.objectStore('customTemplates').put({ id: 'custom-legacy', name: 'Atual', description: '', definition: { blocks: [] }, createdAt: schedule.createdAt, updatedAt: schedule.updatedAt })
    tx.oncomplete = () => { oldDb.close(); resolve() }
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
  assert.equal((await openAppDatabase()).version, 6)
  const versions = await getScheduleVersions(schedule.id)
  const migratedOfficial = versions.find(v => v.id === official.id)?.content
  const migratedCustom = versions.find(v => v.id === custom.id)?.content
  assert.ok(migratedOfficial?.mode === 'visual' && migratedOfficial.templateSnapshot)
  assert.ok(migratedCustom?.mode === 'visual' && migratedCustom.templateSnapshot === null)
  assert.deepEqual(migratedCustom?.mode === 'visual' && migratedCustom.values, { a: 'Preservado' })
  assert.ok((await getEditableDraft(draft.id))?.contents.visual?.templateSnapshot)
})

test('rejeita nova gravação visual sem snapshot antes de alterar o banco', async () => {
  const version = createVersion()
  if (version.content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  delete version.content.templateSnapshot
  await assert.rejects(saveDraft(createSchedule(), version), /Snapshot obrigatório/)
  assert.deepEqual(await getSchedules(), [])
})

test('gestão de modelos cria, edita e exclui sem sobrescrever conflitos ou cronogramas', async () => {
  const definition = { ...createEmptyTemplate('custom-managed'), blocks: [createBlock('text', 'a')] }
  const original = makeCustomTemplateRecord(definition, null, '2026-11-14T00:00:00.000Z')
  await saveManagedCustomTemplate(original, null)
  assert.deepEqual(await getCustomTemplate(original.id), original)
  await assert.rejects(saveManagedCustomTemplate(original, null), /mudou/)
  const schedule = createSchedule()
  const version = createVersion({ content: { mode: 'visual', templateId: definition.id, values: { a: 'Valor' }, removedBlockIds: [], templateSnapshot: definition }, sourceTemplateId: definition.id })
  await saveDraft(schedule, version)
  const edited = makeCustomTemplateRecord({ ...definition, name: 'Revisado' }, original, original.updatedAt)
  await saveManagedCustomTemplate(edited, original.updatedAt)
  await assert.rejects(deleteManagedCustomTemplate(original.id, original.updatedAt), /mudou/)
  await deleteManagedCustomTemplate(edited.id, edited.updatedAt)
  assert.equal(await getCustomTemplate(edited.id), undefined)
  assert.deepEqual((await getScheduleVersions(schedule.id))[0], version)
  await assert.rejects(deleteManagedCustomTemplate('saturday', original.updatedAt), /protegidos/)
})

test('persiste fragmentos literais em rascunhos e versões sem sobrescrever original', async () => {
  const schedule = createSchedule()
  const original = createVersion({ content: { mode: 'free-text', text: 'Hino: A - 1\r\n  Observação  \r\n' }, sourceTemplateId: null })
  await saveDraft(schedule, original)
  const visual = createVersion({ id: 'converted-version', createdAt: '2026-10-22T13:00:00.000Z' })
  if (visual.content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  visual.content.freeTextBlocks = ['  Observação  \r\n', '', '★']
  await createScheduleVersion(schedule.id, visual)
  const draft = createEditableDraft({ contents: { visual: visual.content, freeText: original.content.mode === 'free-text' ? original.content : null } })
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  await saveEditableDraft(draft)
  await closeAppDatabase()
  assert.deepEqual((await getScheduleVersions(schedule.id)).find(v=>v.id===original.id)?.content, original.content)
  assert.deepEqual((await getScheduleVersions(schedule.id)).find(v=>v.id===visual.id)?.content, visual.content)
  assert.deepEqual((await getEditableDraft(draft.id))?.contents, draft.contents)
})
test('migra v5 para v6 acrescentando lista vazia sem perder o snapshot ou texto', async () => {
  const schedule = createSchedule(), version = createVersion(), draft = createEditableDraft()
  if (version.content.mode !== 'visual' || !draft.contents.visual) throw new Error('Conteúdo visual esperado')
  delete version.content.freeTextBlocks; delete draft.contents.visual.freeTextBlocks
  draft.contents.freeText = { mode: 'free-text', text: 'Original\r\n  ' }
  const old = await new Promise<IDBDatabase>((resolve,reject) => {
    const req = indexedDB.open(DATABASE_NAME,5)
    req.onupgradeneeded = () => {
      const db = req.result
      const schedules = db.createObjectStore('schedules',{keyPath:'id'}); schedules.createIndex('updatedAt','updatedAt'); schedules.createIndex('deletedAt','deletedAt')
      const versions = db.createObjectStore('versions',{keyPath:'id'}); versions.createIndex('scheduleId','scheduleId'); versions.createIndex('createdAt','createdAt')
      const drafts = db.createObjectStore('drafts',{keyPath:'id'}); drafts.createIndex('templateId','templateId'); drafts.createIndex('updatedAt','updatedAt')
      db.createObjectStore('customTemplates',{keyPath:'id'}).createIndex('updatedAt','updatedAt')
    }
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error)
  })
  await new Promise<void>((resolve,reject) => {
    const tx = old.transaction(['schedules','versions','drafts'],'readwrite')
    tx.objectStore('schedules').put(schedule); tx.objectStore('versions').put(version); tx.objectStore('drafts').put(draft)
    tx.oncomplete = () => { old.close(); resolve() }; tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error)
  })
  assert.equal((await openAppDatabase()).version,6)
  assert.deepEqual((await getScheduleVersions(schedule.id))[0].content, {...version.content, freeTextBlocks: []})
  assert.deepEqual((await getEditableDraft(draft.id))?.contents, {...draft.contents, visual: {...draft.contents.visual, freeTextBlocks: []}})
})

test('mantém snapshots oficiais antigos e novos independentes no IndexedDB v6', async () => {
  const schedule = createSchedule()
  const values = { 'opening-hymn-sabbath-school': { name: 'A', number: '1' }, 'musical-message-1': { song: 'B', responsible: 'C', link: 'https://example.com/a' } }
  const legacy = legacyOfficialSnapshot('saturday')!
  const current = captureTemplateSnapshot(officialTemplates.saturday)
  const original = createVersion({ content: { mode: 'visual', templateId: 'saturday', values, removedBlockIds: [], templateSnapshot: legacy, freeTextBlocks: [] } })
  const next = createVersion({ id: 'version-new-rules', createdAt: '2026-10-22T13:00:00.000Z', content: { mode: 'visual', templateId: 'saturday', values, removedBlockIds: [], templateSnapshot: current, freeTextBlocks: [] } })
  await saveDraft(schedule, original)
  await createScheduleVersion(schedule.id, next)
  await closeAppDatabase()
  assert.equal((await openAppDatabase()).version, 6)
  const stored = await getScheduleVersions(schedule.id)
  assert.deepEqual(stored.find(v => v.id === original.id), original)
  assert.deepEqual(stored.find(v => v.id === next.id), next)
  for (const version of stored) {
    if (version.content.mode !== 'visual' || !version.content.templateSnapshot) throw new Error('Snapshot esperado')
    const output = formatWhatsAppSchedule({ template: version.content.templateSnapshot, date: version.date, values })
    assert.ok(output.includes(version.id === original.id ? 'A  - 1' : 'A - 1'))
    assert.ok(output.includes(version.id === original.id ? '\n\nLink: https://example.com/a' : '\n\nhttps://example.com/a'))
  }
})

test('rejeita sobrescrita de versão excluída e mantém sua marca de lixeira', async () => {
  const schedule = createSchedule(), original = createVersion()
  await saveDraft(schedule, original)
  const deletedAt = '2026-10-23T12:00:00.000Z'
  await markVersionDeleted(original.id, deletedAt)
  await assert.rejects(saveDraft(schedule, original), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_EXISTS')
  assert.deepEqual(await getScheduleVersions(schedule.id, { includeDeleted: true }), [{ ...original, deletedAt }])
})

test('criação estrita não usa um cronograma existente nem muda seus metadados', async () => {
  const schedule = createSchedule(), original = createVersion()
  await saveDraft(schedule, original, { newScheduleOnly: true })
  await assert.rejects(saveDraft({ ...schedule, name: 'Conflito' }, createVersion({ id: 'version-2' }), { newScheduleOnly: true }), (error: unknown) => error instanceof StorageError && error.code === 'SCHEDULE_EXISTS')
  assert.deepEqual(await getSchedule(schedule.id), schedule)
  assert.deepEqual(await getScheduleVersions(schedule.id), [original])
})

test('adição por saveDraft não substitui nome ou data de criação existentes', async () => {
  const schedule = createSchedule(), original = createVersion()
  await saveDraft(schedule, original)
  const next = createVersion({ id: 'version-2', createdAt: '2026-10-23T12:00:00.000Z' })
  await saveDraft({ ...schedule, name: 'Cópia obsoleta', createdAt: '2026-10-20T12:00:00.000Z' }, next)
  assert.deepEqual(await getSchedule(schedule.id), { ...schedule, updatedAt: next.createdAt })
  assert.deepEqual(await getScheduleVersions(schedule.id), [next, original])
})

test('revalida a origem histórica na mesma transação e bloqueia versão excluída', async () => {
  const { verifyActiveHistorySource } = await import('../../src/storage/database.ts')
  const schedule = createSchedule(), original = createVersion()
  const source = { scheduleId: schedule.id, versionId: original.id }
  await saveDraft(schedule, original)
  assert.deepEqual(await verifyActiveHistorySource(source), original)
  await markVersionDeleted(original.id, '2026-10-23T12:00:00.000Z')
  const check = (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE'
  await assert.rejects(verifyActiveHistorySource(source), check)
  await assert.rejects(createScheduleVersion(schedule.id, createVersion({ id: 'version-2' }), source), check)
  assert.deepEqual(await getScheduleVersions(schedule.id), [])
})

test('origem na lixeira ou purgada impede nova criação derivada em outra data', async () => {
  const schedule = createSchedule(), original = createVersion()
  await saveDraft(schedule, original)
  const source = { scheduleId: schedule.id, versionId: original.id }
  const target = createSchedule({ id: 'outro', name: 'Outra data' })
  const version = createVersion({ id: 'outra-versao', scheduleId: target.id, date: '2026-10-31' })
  const check = (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE'
  await markScheduleDeleted(schedule.id, '2026-10-23T12:00:00.000Z')
  await assert.rejects(saveDraft(target, version, { newScheduleOnly: true, source }), check)
  await deleteScheduleAndVersions(schedule.id)
  await assert.rejects(saveDraft(target, version, { newScheduleOnly: true, source }), check)
  assert.equal(await getSchedule(target.id), undefined)
  assert.equal(await getSchedule(schedule.id), undefined)
  assert.deepEqual(await getScheduleVersions(target.id), [])
})

test('origem ativa permite salvar versão independente e novo cronograma em outra data', async () => {
  const schedule = createSchedule(), original = createVersion()
  await saveDraft(schedule, original)
  const source = { scheduleId: schedule.id, versionId: original.id }
  const second = createVersion({ id: 'version-2', createdAt: '2026-10-23T12:00:00.000Z' })
  await createScheduleVersion(schedule.id, second, source)
  const target = createSchedule({ id: 'outro' })
  const version = createVersion({ id: 'outra-versao', scheduleId: target.id, date: '2026-10-31' })
  await saveDraft(target, version, { newScheduleOnly: true, source })
  assert.deepEqual(await getScheduleVersions(schedule.id), [second, original])
  assert.deepEqual(await getScheduleVersions(target.id), [version])
})

test('rascunho exige revisão explícita e bloqueia gravação obsoleta', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const first = createEditableDraft()
  const saved = await saveEditableDraft(first)
  const next = { ...first, contents: { ...first.contents, freeText: { mode: 'free-text' as const, text: 'Alteração confirmada' } } }
  const updated = await saveEditableDraft(next, saved.updatedAt)
  assert.ok(updated.updatedAt > saved.updatedAt)
  const check = (error: unknown) => error instanceof StorageError && error.code === 'DRAFT_CONFLICT'
  await assert.rejects(saveEditableDraft(first, saved.updatedAt), check)
  await assert.rejects(saveEditableDraft(first), check)
  assert.deepEqual(await getEditableDraft(first.id), updated)
})

test('duas gravações concorrentes da mesma revisão têm somente uma vencedora', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const first = await saveEditableDraft(createEditableDraft())
  const variants = ['A', 'B'].map(text => ({ ...first, contents: { ...first.contents, freeText: { mode: 'free-text' as const, text } } }))
  const results = await Promise.allSettled(variants.map(draft => saveEditableDraft(draft, first.updatedAt)))
  const winner = results.find(result => result.status === 'fulfilled')
  const loser = results.find(result => result.status === 'rejected')
  assert.ok(winner && winner.status === 'fulfilled')
  assert.ok(loser && loser.status === 'rejected' && loser.reason instanceof StorageError && loser.reason.code === 'DRAFT_CONFLICT')
  assert.deepEqual(await getEditableDraft(first.id), winner.value)
})

test('rascunho removido não é recriado por gravação com revisão antiga', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const first = await saveEditableDraft(createEditableDraft())
  await deleteEditableDraft(first.id)
  await assert.rejects(saveEditableDraft(first, first.updatedAt), (error: unknown) => error instanceof StorageError && error.code === 'DRAFT_CONFLICT')
  assert.equal(await getEditableDraft(first.id), undefined)
})

test('revisão do rascunho permanece crescente quando o relógio retrocede', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const first = await saveEditableDraft(createEditableDraft())
  const updated = await saveEditableDraft({ ...first, updatedAt: '2020-01-01T00:00:00.000Z', date: '2026-10-31' }, first.updatedAt)
  assert.equal(Date.parse(updated.updatedAt), Date.parse(first.updatedAt) + 1)
  assert.equal(updated.createdAt, first.createdAt)
  assert.deepEqual(await getEditableDraft(first.id), updated)
})

test('rascunho sem alterações não incrementa a revisão nem cria conflito artificial', async () => {
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const first = await saveEditableDraft(createEditableDraft())
  const same = await saveEditableDraft({ ...first, updatedAt: '2026-10-23T00:00:00.000Z' }, first.updatedAt)
  assert.deepEqual(same, first)
  const next = await saveEditableDraft({ ...first, date: '2026-10-31' }, first.updatedAt)
  assert.ok(next.updatedAt > first.updatedAt)
})

test('duplica somente a versão selecionada com novo ID e preserva conteúdo histórico e original', async () => {
  const schedule = createSchedule()
  const original = createVersion({ content: { mode: 'visual', templateId: 'saturday', values: { regency: 'Original' }, removedBlockIds: ['pre-moments-2'], freeTextBlocks: ['  trecho\n★ literal'], templateSnapshot: legacyOfficialSnapshot('saturday') } })
  await saveDraft(schedule, original)
  const latest = createVersion({ id: 'version-2', createdAt: '2026-10-22T13:00:00.000Z', content: { mode: 'free-text', text: 'Mais recente' }, sourceTemplateId: null })
  await createScheduleVersion(schedule.id, latest)
  const before = await getScheduleVersions(schedule.id)
  const copy = await duplicateSchedule(schedule.id, { mode: 'selected', versionId: original.id })
  const versions = await getScheduleVersions(copy.id)
  assert.notEqual(copy.id, schedule.id)
  assert.equal(copy.name, `${schedule.name} (Cópia)`)
  assert.equal(versions.length, 1)
  assert.notEqual(versions[0].id, original.id)
  assert.equal(versions[0].scheduleId, copy.id)
  assert.equal(versions[0].date, original.date)
  assert.deepEqual(versions[0].content, original.content)
  assert.deepEqual(await getScheduleVersions(schedule.id), before)
  assert.equal((await getSchedules()).length, 2)
  assert.equal((await getEditableDraftsForTemplate('saturday')).length, 0)
  await createScheduleVersion(copy.id, createVersion({ id: 'copy-edit', scheduleId: copy.id, content: { mode: 'free-text', text: 'Cópia editada' }, sourceTemplateId: null, createdAt: new Date(Date.now() + 1000).toISOString() }))
  assert.deepEqual(await getScheduleVersions(schedule.id), before)
  assert.equal((await getScheduleVersions(copy.id)).length, 2)
})

test('duplica histórico ativo em ordem, sem copiar versões na lixeira nem rascunhos', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  const { saveEditableDraft } = await import('../../src/storage/database.ts')
  const draft = await saveEditableDraft(createEditableDraft())
  for (let i = 2; i <= 4; i++) {
    await createScheduleVersion(schedule.id, createVersion({ id: `version-${i}`, createdAt: `2026-10-22T1${i}:00:00.000Z`, content: { mode: 'free-text', text: `Versão ${i}` }, sourceTemplateId: null }))
  }
  await markVersionDeleted('version-3', '2026-10-23T00:00:00.000Z')
  const before = await getScheduleVersions(schedule.id, { includeDeleted: true })
  const active = before.filter(version => version.deletedAt == null)
  const copy = await duplicateSchedule(schedule.id, { mode: 'all', expectedVersionIds: active.map(v => v.id) })
  const copies = await getScheduleVersions(copy.id, { includeDeleted: true })
  assert.deepEqual(copies.map(v => v.content), active.map(v => v.content))
  assert.deepEqual(copies.map(v => v.date), active.map(v => v.date))
  assert.ok(copies.every(v => v.scheduleId === copy.id && v.deletedAt === null && !before.some(old => old.id === v.id)))
  assert.equal(new Set(copies.map(v => v.id)).size, copies.length)
  assert.deepEqual(await getScheduleVersions(schedule.id, { includeDeleted: true }), before)
  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.equal((await getEditableDraftsForTemplate('saturday')).length, 1)
})

test('rejeita duplicação de origem excluída, versão excluída ou versão de outro cronograma', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  const another = createSchedule({ id: 'other' })
  await saveDraft(another, createVersion({ id: 'other-version', scheduleId: another.id }))
  const check = (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE'
  await assert.rejects(duplicateSchedule(schedule.id, { mode: 'selected', versionId: 'other-version' }), check)
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  await assert.rejects(duplicateSchedule(schedule.id, { mode: 'selected', versionId: 'version-1' }), check)
  await assert.rejects(duplicateSchedule(schedule.id, { mode: 'all', expectedVersionIds: [] }), check)
  await markScheduleDeleted(another.id, '2026-10-23T00:00:00.000Z')
  await assert.rejects(duplicateSchedule(another.id, { mode: 'selected', versionId: 'other-version' }), check)
  assert.equal((await getSchedules({ includeDeleted: true })).length, 2)
})

test('rejeita duplicação integral quando histórico ativo mudou após abrir a confirmação', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  await createScheduleVersion(schedule.id, createVersion({ id: 'version-2', createdAt: '2026-10-22T13:00:00.000Z' }))
  await assert.rejects(duplicateSchedule(schedule.id, { mode: 'all', expectedVersionIds: ['version-1'] }), (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE')
  assert.equal((await getSchedules()).length, 1)
  assert.equal((await getScheduleVersions(schedule.id)).length, 2)
})

test('duas duplicações concorrentes respeitam a última vaga de cronogramas ativos', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  for (let i = 2; i <= 9; i++) {
    await saveDraft(createSchedule({ id: `schedule-${i}` }), createVersion({ id: `initial-${i}`, scheduleId: `schedule-${i}` }))
  }
  const results = await Promise.allSettled([1, 2].map(() => duplicateSchedule(schedule.id, { mode: 'selected', versionId: 'version-1' })))
  assert.equal(results.filter(r => r.status === 'fulfilled').length, 1)
  const rejected = results.find(r => r.status === 'rejected')
  assert.ok(rejected && rejected.status === 'rejected' && rejected.reason instanceof StorageError && rejected.reason.code === 'SCHEDULE_LIMIT_REACHED')
  assert.equal((await getSchedules()).length, 10)
  assert.equal((await getScheduleVersions(schedule.id)).length, 1)
  await markScheduleDeleted('schedule-2', '2026-10-23T00:00:00.000Z')
  const copy = await duplicateSchedule(schedule.id, { mode: 'selected', versionId: 'version-1' })
  assert.equal((await getScheduleVersions(copy.id)).length, 1)
  assert.equal((await getSchedules()).length, 10)
})

test('duplicação integral de dez versões mantém o limite e IDs distintos', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  for (let i = 2; i <= 10; i++) await createScheduleVersion(schedule.id, createVersion({ id: `version-${i}`, createdAt: `2026-10-22T12:${String(i).padStart(2, '0')}:00.000Z` }))
  const originals = await getScheduleVersions(schedule.id)
  const copy = await duplicateSchedule(schedule.id, { mode: 'all', expectedVersionIds: originals.map(v => v.id) })
  const copies = await getScheduleVersions(copy.id)
  assert.equal(copies.length, 10)
  assert.equal(new Set(copies.map(v => v.id)).size, 10)
  assert.ok(copies.every(v => !originals.some(old => old.id === v.id)))
  await assert.rejects(createScheduleVersion(copy.id, createVersion({ id: 'eleventh-copy', scheduleId: copy.id })), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_LIMIT_REACHED')
})

test('falha durante a gravação de uma versão da cópia aborta a transação inteira', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  await createScheduleVersion(schedule.id, createVersion({ id: 'version-2', createdAt: '2026-10-22T13:00:00.000Z' }))
  const before = await getScheduleVersions(schedule.id)
  const add = IDBObjectStore.prototype.add
  let copies = 0
  IDBObjectStore.prototype.add = function (...args: Parameters<IDBObjectStore['add']>) {
    if (this.name === 'versions' && ++copies === 2) throw new DOMException('Falha de teste', 'QuotaExceededError')
    return add.apply(this, args)
  }
  try {
    await assert.rejects(duplicateSchedule(schedule.id, { mode: 'all', expectedVersionIds: before.map(v => v.id) }), /Falha de teste/)
  } finally { IDBObjectStore.prototype.add = add }
  assert.equal((await getSchedules({ includeDeleted: true })).length, 1)
  assert.deepEqual(await getScheduleVersions(schedule.id), before)
  const database = await openAppDatabase()
  const count = await new Promise<number>((resolve, reject) => {
    const request = database.transaction('versions', 'readonly').objectStore('versions').count()
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  assert.equal(count, 2)
})

function historyItem(id: string, date: string | null, content?: ScheduleVersionRecord['content'], name = id, updatedAt = '2026-10-22T12:00:00.000Z'): ScheduleListItem {
  const schedule = createSchedule({ id, name, updatedAt })
  const latestVersion = date === null ? null : createVersion({ scheduleId: id, date, ...(content ? { content } : {}) })
  return { schedule, latestVersion, versionCount: latestVersion ? 1 : 0, activeVersionIds: latestVersion ? [latestVersion.id] : [] }
}

test('ordena histórico pela programação, com desempate estável e sem mutar a lista', () => {
  const items = [historyItem('old', '2026-10-01', undefined, 'Antigo', '2026-11-01T12:00:00.000Z'), historyItem('empty', null), historyItem('new', '2026-11-01'), historyItem('br', '15/11/2026'), historyItem('invalid', '2026-02-31')]
  assert.deepEqual(filterHistory(items, '', '').map(i => i.schedule.id), ['br', 'new', 'old', 'empty', 'invalid'])
  assert.deepEqual(items.map(i => i.schedule.id), ['old', 'empty', 'new', 'br', 'invalid'])
  const tied = [historyItem('b', '2026-11-01'), historyItem('a', '2026-11-01')]
  assert.deepEqual(filterHistory(tied, '', '').map(i => i.schedule.id), ['a', 'b'])
  assert.equal(historyDateLabel('2026-02-31'), 'Data não informada')
})

test('busca por nome sem acentos, data ISO e data brasileira', () => {
  const items = [historyItem('a', '2026-11-21', undefined, 'Programação Especial'), historyItem('b', '2026-11-22', undefined, 'Domingo')]
  for (const query of ['programacao especial', '21/11/2026', '2026-11-21', 'especial 21/11']) {
    assert.deepEqual(filterHistory(items, query, '').map(i => i.schedule.id), ['a'])
  }
})

test('filtro distingue texto livre, IDs de modelos e ausência de versões', () => {
  const model = { ...createEmptyTemplate('custom-filter'), name: 'Especial', blocks: [createBlock('text', 'welcome')] }
  const items = [historyItem('sat', '2026-11-21'), historyItem('free', '2026-11-22', { mode: 'free-text', text: 'Livre' }), historyItem('sun', '2026-11-22', { mode: 'visual', templateId: 'sunday', values: {}, removedBlockIds: [], templateSnapshot: captureTemplateSnapshot(officialTemplates.sunday, 'sunday') }), historyItem('custom', '2026-11-23', { mode: 'visual', templateId: model.id, values: {}, removedBlockIds: [], templateSnapshot: captureTemplateSnapshot(model, model.id) }), historyItem('empty', null)]
  const options = historyTypeOptions(items).map(o => o.value).sort()
  assert.deepEqual(options, ['empty', 'free-text', 'visual:custom-filter', 'visual:saturday', 'visual:sunday'])
  assert.deepEqual(filterHistory(items, '22/11', 'free-text').map(i => i.schedule.id), ['free'])
  assert.deepEqual(filterHistory(items, '', 'visual:custom-filter').map(i => i.schedule.id), ['custom'])
  assert.deepEqual(filterHistory(items, '', 'empty').map(i => i.schedule.id), ['empty'])
})

test('esvazia apenas cronogramas completos excluídos, preservando versões individuais e rascunhos', async () => {
  for (const id of ['a', 'b', 'active']) {
    await saveDraft(createSchedule({ id }), createVersion({ id: `${id}-1`, scheduleId: id }))
    await createScheduleVersion(id, createVersion({ id: `${id}-2`, scheduleId: id, createdAt: '2026-10-22T13:00:00.000Z' }))
    await markVersionDeleted(`${id}-1`, '2026-10-23T00:00:00.000Z')
  }
  const draft = await saveEditableDraft(createEditableDraft(), null)
  for (const id of ['a', 'b']) await markScheduleDeleted(id, '2026-10-24T00:00:00.000Z')
  const before = await getTrashContents()
  assert.equal(before.deletedSchedules.length, 2)
  assert.equal(before.deletedVersions.length, 1)
  assert.deepEqual(await emptyDeletedSchedules(before.deletedSchedules.map(trashPurgeTarget)), { schedules: 2, versions: 4 })
  assert.equal(await getSchedule('a'), undefined)
  assert.equal(await getSchedule('b'), undefined)
  assert.deepEqual(await getScheduleVersions('a', { includeDeleted: true }), [])
  assert.deepEqual(await getScheduleVersions('b', { includeDeleted: true }), [])
  assert.deepEqual(await getTrashContents(), { deletedSchedules: [], deletedVersions: before.deletedVersions })
  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.equal((await getScheduleVersions('active')).length, 1)
})

test('bloqueia esvaziamento se outro cronograma for excluído depois da confirmação', async () => {
  await saveDraft(createSchedule(), createVersion())
  await saveDraft(createSchedule({ id: 'other' }), createVersion({ id: 'other-version', scheduleId: 'other' }))
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const expected = (await getTrashContents()).deletedSchedules.map(trashPurgeTarget)
  await markScheduleDeleted('other', '2026-10-23T00:00:00.000Z')
  await assert.rejects(emptyDeletedSchedules(expected), /lixeira mudou/)
  assert.equal((await getTrashContents()).deletedSchedules.length, 2)
})

test('bloqueia esvaziamento quando um alvo foi restaurado e excluído novamente', async () => {
  await saveDraft(createSchedule(), createVersion())
  const stamp = '2026-10-23T00:00:00.000Z'
  await markScheduleDeleted('schedule-1', stamp)
  const expected = (await getTrashContents()).deletedSchedules.map(trashPurgeTarget)
  await restoreSchedule('schedule-1')
  await markScheduleDeleted('schedule-1', stamp)
  await assert.rejects(emptyDeletedSchedules(expected), /lixeira mudou/)
  await assert.rejects(deleteScheduleAndVersions('schedule-1', expected[0]), /lixeira mudou/)
  assert.equal((await getScheduleVersions('schedule-1', { includeDeleted: true })).length, 1)
})

test('esvaziamento e restauração concorrentes nunca eliminam cronograma restaurado', async () => {
  await saveDraft(createSchedule(), createVersion())
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const expected = (await getTrashContents()).deletedSchedules.map(trashPurgeTarget)
  const results = await Promise.allSettled([restoreSchedule('schedule-1'), emptyDeletedSchedules(expected)])
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
  const parent = await getSchedule('schedule-1')
  if (results[0].status === 'fulfilled') {
    assert.equal(parent?.deletedAt, null)
    assert.equal((await getScheduleVersions('schedule-1')).length, 1)
  } else {
    assert.equal(parent, undefined)
    assert.deepEqual(await getScheduleVersions('schedule-1', { includeDeleted: true }), [])
  }
})

test('falha na exclusão coletiva reverte todas as exclusões da transação', async () => {
  for (const id of ['a', 'b']) {
    await saveDraft(createSchedule({ id }), createVersion({ id: `${id}-1`, scheduleId: id }))
    await markScheduleDeleted(id, '2026-10-23T00:00:00.000Z')
  }
  const before = await getTrashContents()
  const remove = IDBObjectStore.prototype.delete
  let calls = 0
  IDBObjectStore.prototype.delete = function (...args: Parameters<IDBObjectStore['delete']>) {
    if (this.name === 'versions' && ++calls === 2) throw new DOMException('Falha simulada de exclusão', 'QuotaExceededError')
    return remove.apply(this, args)
  }
  try { await assert.rejects(emptyDeletedSchedules(before.deletedSchedules.map(trashPurgeTarget)), /Falha simulada/) }
  finally { IDBObjectStore.prototype.delete = remove }
  assert.deepEqual(await getTrashContents(), before)
})

test('esvaziamento sem alvos não apaga versões individuais e rejeita conjunto inesperado', async () => {
  await saveDraft(createSchedule(), createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  assert.deepEqual(await emptyDeletedSchedules([]), { schedules: 0, versions: 0 })
  assert.equal((await getTrashContents()).deletedVersions.length, 1)
  await markScheduleDeleted('schedule-1', '2026-10-24T00:00:00.000Z')
  await assert.rejects(emptyDeletedSchedules([]), /lixeira mudou/)
})

test('rejeita exclusão individual de versão cujo cronograma está na lixeira', async () => {
  await saveDraft(createSchedule(), createVersion())
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const before = await getTrashContents()
  await assert.rejects(markVersionDeleted('version-1', '2026-10-24T00:00:00.000Z'), (error: unknown) => error instanceof StorageError && error.code === 'SCHEDULE_DELETED')
  assert.deepEqual(await getTrashContents(), before)
})

test('exclusão e restauração individual atualizam atividade do pai sem regressão do relógio', async () => {
  const schedule = createSchedule({ updatedAt: '2099-10-22T12:00:00.000Z' })
  await saveDraft(schedule, createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  const deleted = await getSchedule(schedule.id)
  assert.equal(Date.parse(deleted!.updatedAt), Date.parse(schedule.updatedAt) + 1)
  const { restoreScheduleVersion } = await import('../../src/storage/database.ts')
  await restoreScheduleVersion('version-1')
  assert.equal(Date.parse((await getSchedule(schedule.id))!.updatedAt), Date.parse(deleted!.updatedAt) + 1)
  assert.equal((await getScheduleVersions(schedule.id)).length, 1)
})

test('Home conta apenas ativos, lista três IDs distintos por atividade e atualiza após lixeira', async () => {
  for (let i = 1; i <= 5; i++) {
    const id = `home-${i}`
    await saveDraft(createSchedule({ id, name: 'Mesmo nome', updatedAt: `2026-10-22T12:0${i}:00.000Z` }), createVersion({ id: `${id}-1`, scheduleId: id, date: '2026-10-24' }))
  }
  await markVersionDeleted('home-1-1', '2026-10-23T00:00:00.000Z')
  await markScheduleDeleted('home-5', '2026-10-24T00:00:00.000Z')
  const home = await getHomeActivity()
  assert.equal(home.total, 4)
  assert.deepEqual(home.recent.map(item => item.schedule.id), ['home-1', 'home-4', 'home-3'])
  assert.equal(home.recent[0].latestVersion, null)
  await restoreSchedule('home-5')
  assert.equal((await getHomeActivity()).total, 5)
  assert.equal((await getHomeActivity()).recent[0].schedule.id, 'home-5')
})

test('esvaziamento preserva rascunho e bloqueia recriação derivada de origem purgada', async () => {
  await saveDraft(createSchedule(), createVersion())
  const draft = await saveEditableDraft(createEditableDraft(), null)
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  await emptyDeletedSchedules((await getTrashContents()).deletedSchedules.map(trashPurgeTarget))
  await assert.rejects(saveDraft(createSchedule({ id: 'new' }), createVersion({ id: 'new-version', scheduleId: 'new' }), { newScheduleOnly: true, source: { scheduleId: 'schedule-1', versionId: 'version-1' } }), (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE')
  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.equal((await getSchedules()).length, 0)
})

test('exclusão definitiva confirmada de um cronograma não remove outros itens da lixeira', async () => {
  for (const id of ['one', 'two', 'active']) {
    await saveDraft(createSchedule({ id }), createVersion({ id: `${id}-version`, scheduleId: id }))
  }
  await markScheduleDeleted('one', '2026-10-23T00:00:00.000Z')
  await markScheduleDeleted('two', '2026-10-23T00:00:00.000Z')
  await markVersionDeleted('active-version', '2026-10-23T00:00:00.000Z')
  const before = await getTrashContents()
  const target = before.deletedSchedules.find(item => item.schedule.id === 'one')!
  await deleteScheduleAndVersions('one', trashPurgeTarget(target))
  const after = await getTrashContents()
  assert.deepEqual(after.deletedSchedules, before.deletedSchedules.filter(item => item.schedule.id !== 'one'))
  assert.deepEqual(after.deletedVersions, before.deletedVersions)
  assert.equal(await getSchedule('one'), undefined)
  assert.deepEqual(await getScheduleVersions('one', { includeDeleted: true }), [])
})

test('restauração de versão respeita dez vagas e mantém atividade quando bloqueada', async () => {
  const { restoreScheduleVersion } = await import('../../src/storage/database.ts')
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  for (let i = 2; i <= 11; i++) await createScheduleVersion(schedule.id, createVersion({ id: `version-${i}` }))
  const before = await getSchedule(schedule.id)
  await assert.rejects(restoreScheduleVersion('version-1'), (error: unknown) => error instanceof StorageError && error.code === 'VERSION_LIMIT_REACHED')
  assert.deepEqual(await getSchedule(schedule.id), before)
  assert.equal((await getScheduleVersions(schedule.id)).length, 10)
  await markVersionDeleted('version-11', '2026-10-24T00:00:00.000Z')
  await restoreScheduleVersion('version-1')
  assert.equal((await getScheduleVersions(schedule.id)).length, 10)
  assert.ok((await getScheduleVersions(schedule.id)).some(version => version.id === 'version-1'))
})

async function prepareMixedTrash() {
  for (const id of ['a', 'b', 'active', 'other']) {
    await saveDraft(createSchedule({ id }), createVersion({ id: `${id}-1`, scheduleId: id }))
    await createScheduleVersion(id, createVersion({ id: `${id}-2`, scheduleId: id, createdAt: '2026-10-22T13:00:00.000Z' }))
    await markVersionDeleted(`${id}-1`, '2026-10-23T00:00:00.000Z')
  }
  for (const id of ['a', 'b']) await markScheduleDeleted(id, '2026-10-24T00:00:00.000Z')
  return getTrashContents()
}

test('exclui definitivamente uma versão individual mantendo o cronograma, suas outras versões e rascunhos', async () => {
  const trash = await prepareMixedTrash()
  const draft = await saveEditableDraft(createEditableDraft(), null)
  const target = trash.deletedVersions.find(item => item.schedule.id === 'active')!
  assert.deepEqual(await purgeTrashSelection({ mode: 'selected', schedules: [], versions: [trashPurgeTarget(target)] }), { schedules: 0, versions: 1 })
  assert.ok(await getSchedule('active'))
  assert.deepEqual((await getScheduleVersions('active', { includeDeleted: true })).map(v => v.id), ['active-2'])
  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.ok((await getSchedule('active'))!.updatedAt > target.schedule.updatedAt)
  assert.equal((await getTrashContents()).deletedSchedules.length, 2)
})

test('esvazia todas as versões individuais sem eliminar cronogramas completos da lixeira', async () => {
  const trash = await prepareMixedTrash()
  assert.deepEqual(await purgeTrashSelection({ mode: 'versions', schedules: [], versions: trash.deletedVersions.map(trashPurgeTarget) }), { schedules: 0, versions: 2 })
  assert.deepEqual((await getTrashContents()).deletedSchedules, trash.deletedSchedules)
  assert.equal((await getTrashContents()).deletedVersions.length, 0)
  assert.equal((await getSchedules()).length, 2)
})

test('esvazia toda a lixeira sem contar duas vezes versões de cronogramas excluídos', async () => {
  const trash = await prepareMixedTrash()
  assert.deepEqual(await purgeTrashSelection({ mode: 'all', schedules: trash.deletedSchedules.map(trashPurgeTarget), versions: trash.deletedVersions.map(trashPurgeTarget) }), { schedules: 2, versions: 6 })
  assert.deepEqual(await getTrashContents(), { deletedSchedules: [], deletedVersions: [] })
  assert.equal((await getSchedules()).length, 2)
  assert.equal((await getScheduleVersions('active')).length, 1)
})

test('seleção mista exclui apenas cronograma e versão selecionados', async () => {
  const trash = await prepareMixedTrash()
  const a = trash.deletedSchedules.find(item => item.schedule.id === 'a')!
  const active = trash.deletedVersions.find(item => item.schedule.id === 'active')!
  assert.deepEqual(await purgeTrashSelection({ mode: 'selected', schedules: [trashPurgeTarget(a)], versions: [trashPurgeTarget(active)] }), { schedules: 1, versions: 3 })
  const remaining = await getTrashContents()
  assert.deepEqual(remaining.deletedSchedules.map(item => item.schedule.id), ['b'])
  assert.deepEqual(remaining.deletedVersions.map(item => item.schedule.id), ['other'])
})

test('rejeita versão ativa, alvo repetido e sobreposição sem exclusão parcial', async () => {
  const trash = await prepareMixedTrash()
  const parent = trash.deletedVersions.find(item => item.schedule.id === 'active')!
  const active = (await getScheduleVersions('active'))[0]
  const wrong = trashPurgeTarget({ schedule: parent.schedule, versions: [active] })
  const whole = trashPurgeTarget(trash.deletedSchedules[0])
  const one = trashPurgeTarget(parent)
  for (const versions of [[wrong], [one, one], [whole]]) {
    await assert.rejects(purgeTrashSelection({ mode: 'selected', schedules: [whole], versions }), /lixeira mudou/)
    assert.deepEqual(await getTrashContents(), trash)
  }
})

test('modo versões rejeita novo item e seleção manual rejeita versão restaurada', async () => {
  const trash = await prepareMixedTrash()
  const expected = trash.deletedVersions.map(trashPurgeTarget)
  await markVersionDeleted('other-2', '2026-10-25T00:00:00.000Z')
  await assert.rejects(purgeTrashSelection({ mode: 'versions', schedules: [], versions: expected }), /lixeira mudou/)
  const fresh = await getTrashContents()
  const active = fresh.deletedVersions.find(item => item.schedule.id === 'active')!
  const { restoreScheduleVersion } = await import('../../src/storage/database.ts')
  await restoreScheduleVersion('active-1')
  await assert.rejects(purgeTrashSelection({ mode: 'selected', schedules: fresh.deletedSchedules.map(trashPurgeTarget), versions: [trashPurgeTarget(active)] }), /lixeira mudou/)
  assert.equal((await getTrashContents()).deletedSchedules.length, 2)
  assert.equal((await getScheduleVersions('active')).length, 2)
})

test('falha na exclusão mista reverte cronograma, versões e atividade', async () => {
  const trash = await prepareMixedTrash()
  const remove = IDBObjectStore.prototype.delete
  let calls = 0
  IDBObjectStore.prototype.delete = function (...args: Parameters<IDBObjectStore['delete']>) {
    if (this.name === 'versions' && ++calls === 5) throw new DOMException('Falha mista simulada', 'QuotaExceededError')
    return remove.apply(this, args)
  }
  try { await assert.rejects(purgeTrashSelection({ mode: 'all', schedules: trash.deletedSchedules.map(trashPurgeTarget), versions: trash.deletedVersions.map(trashPurgeTarget) }), /Falha mista simulada/) }
  finally { IDBObjectStore.prototype.delete = remove }
  assert.deepEqual(await getTrashContents(), trash)
})

test('última versão purgada mantém cronograma ativo sem versão e bloqueia origem histórica', async () => {
  await saveDraft(createSchedule(), createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  const trash = await getTrashContents()
  await purgeTrashSelection({ mode: 'versions', schedules: [], versions: trash.deletedVersions.map(trashPurgeTarget) })
  assert.equal((await getSchedule('schedule-1'))?.deletedAt, null)
  assert.deepEqual(await getScheduleVersions('schedule-1', { includeDeleted: true }), [])
  assert.equal((await getHomeActivity()).total, 1)
  await assert.rejects(saveDraft(createSchedule({ id: 'new' }), createVersion({ id: 'new-version', scheduleId: 'new' }), { newScheduleOnly: true, source: { scheduleId: 'schedule-1', versionId: 'version-1' } }), (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE')
})

test('seleção manual distingue versões excluídas do mesmo cronograma', async () => {
  await saveDraft(createSchedule(), createVersion())
  await createScheduleVersion('schedule-1', createVersion({ id: 'version-2', createdAt: '2026-10-22T13:00:00.000Z' }))
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  await markVersionDeleted('version-2', '2026-10-23T01:00:00.000Z')
  const item = (await getTrashContents()).deletedVersions[0]
  const target = trashPurgeTarget({ schedule: item.schedule, versions: item.versions.filter(v => v.id === 'version-1') })
  assert.deepEqual(await purgeTrashSelection({ mode: 'selected', schedules: [], versions: [target] }), { schedules: 0, versions: 1 })
  assert.deepEqual((await getTrashContents()).deletedVersions[0].versions.map(v => v.id), ['version-2'])
  assert.equal((await getSchedule('schedule-1'))?.deletedAt, null)
})

test('restauração e exclusão definitiva concorrentes da mesma versão têm somente uma vencedora', async () => {
  await saveDraft(createSchedule(), createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  const target = trashPurgeTarget((await getTrashContents()).deletedVersions[0])
  const { restoreScheduleVersion } = await import('../../src/storage/database.ts')
  const results = await Promise.allSettled([restoreScheduleVersion('version-1'), purgeTrashSelection({ mode: 'selected', schedules: [], versions: [target] })])
  assert.equal(results.filter(result => result.status === 'fulfilled').length, 1)
  assert.equal((await getSchedule('schedule-1'))?.deletedAt, null)
  const remaining = await getScheduleVersions('schedule-1', { includeDeleted: true })
  if (results[0].status === 'fulfilled') {
    assert.equal(remaining.length, 1)
    assert.equal(remaining[0].deletedAt, null)
  } else assert.deepEqual(remaining, [])
})

test('lista todos os rascunhos, inclusive texto livre, por revisão sem depender da sessão', async () => {
  const visual = await saveEditableDraft(createEditableDraft({ id: 'legacy-visual' }))
  const text = await saveEditableDraft(createEditableDraft({ id: 'legacy-text', templateId: null, activeMode: 'free-text', contents: { visual: null, freeText: { mode: 'free-text', text: 'Texto anterior' } }, updatedAt: '2026-10-23T00:00:00.000Z' }))
  assert.deepEqual(await getEditableDrafts(), [text, visual])
})

test('recupera ambos os modos e snapshot, fragmentos e omissões em novo ID, sem criar histórico', async () => {
  const base = createEditableDraft({ id: 'sessao-antiga', activeMode: 'free-text' })
  base.contents.visual!.removedBlockIds = ['pre-moments-2']
  base.contents.visual!.freeTextBlocks = ['  Observação: ação \r\nsegunda linha  ']
  base.contents.freeText = { mode: 'free-text', text: '  Texto livre: oração \r\n  ' }
  const source = await saveEditableDraft(base)
  assert.equal(draftRecoveryIssue(source), null)
  const { sessionId, draft } = await recoverEditableDraft(source.id, source.updatedAt)
  assert.equal(draft.id, `${sessionId}:saturday`)
  assert.notEqual(draft.id, source.id)
  assert.equal(draft.date, source.date)
  assert.equal(draft.activeMode, source.activeMode)
  assert.deepEqual(draft.contents, source.contents)
  assert.deepEqual(await getEditableDraft(source.id), source)
  assert.deepEqual(await getEditableDraft(draft.id), draft)
  assert.equal((await getSchedules({ includeDeleted: true })).length, 0)
  assert.equal((await getEditableDrafts()).length, 2)
  const edit = { ...draft, contents: { ...draft.contents, freeText: { mode: 'free-text' as const, text: 'Cópia alterada' } } }
  await saveEditableDraft(edit, draft.updatedAt)
  assert.deepEqual(await getEditableDraft(source.id), source)
})

test('recupera texto livre sem modelo com ID independente e sem alterar espaços', async () => {
  const source = await saveEditableDraft(createEditableDraft({ id: 'antigo:texto', templateId: null, activeMode: 'free-text', contents: { visual: null, freeText: { mode: 'free-text', text: '  Ação 🕊️\r\n  ' } } }))
  const { sessionId, draft } = await recoverEditableDraft(source.id, source.updatedAt)
  assert.equal(draft.id, `${sessionId}:free-text`)
  assert.equal(draft.templateId, null)
  assert.deepEqual(draft.contents, source.contents)
  assert.deepEqual(await getEditableDraft(source.id), source)
})

test('recupera snapshot personalizado mesmo após alteração e exclusão do modelo', async () => {
  const definition = { ...createEmptyTemplate('custom-recovery'), name: 'Modelo de recuperação', blocks: [createBlock('text', 'campo')] }
  const original = makeCustomTemplateRecord(definition)
  await saveManagedCustomTemplate(original, null)
  const snapshot = captureTemplateSnapshot(definition)
  const source = await saveEditableDraft(createEditableDraft({ templateId: snapshot.id, contents: { visual: { mode: 'visual', templateId: snapshot.id, values: {}, removedBlockIds: [], freeTextBlocks: ['trecho'], templateSnapshot: snapshot }, freeText: null } }))
  const changed = makeCustomTemplateRecord({ ...definition, name: 'Nome atualizado' }, original, original.updatedAt)
  await saveManagedCustomTemplate(changed, original.updatedAt)
  await deleteManagedCustomTemplate(changed.id, changed.updatedAt)
  const { draft } = await recoverEditableDraft(source.id, source.updatedAt)
  assert.deepEqual(draft.contents, source.contents)
  assert.equal(draft.contents.visual?.templateSnapshot?.name, snapshot.name)
  assert.equal(await getCustomTemplate(snapshot.id), undefined)
})

test('rejeita revisão obsoleta e origem removida sem criar cópia', async () => {
  const source = await saveEditableDraft(createEditableDraft())
  const updated = await saveEditableDraft({ ...source, date: '2026-11-21' }, source.updatedAt)
  const check = (error: unknown) => error instanceof StorageError && error.code === 'DRAFT_CONFLICT'
  await assert.rejects(recoverEditableDraft(source.id, source.updatedAt), check)
  assert.deepEqual(await getEditableDrafts(), [updated])
  await deleteEditableDraft(source.id)
  await assert.rejects(recoverEditableDraft(source.id, updated.updatedAt), check)
  assert.deepEqual(await getEditableDrafts(), [])
})

test('recuperações concorrentes geram cópias distintas sem modificar a origem', async () => {
  const source = await saveEditableDraft(createEditableDraft())
  const results = await Promise.all([recoverEditableDraft(source.id, source.updatedAt), recoverEditableDraft(source.id, source.updatedAt)])
  assert.notEqual(results[0].draft.id, results[1].draft.id)
  assert.equal((await getEditableDrafts()).length, 3)
  assert.deepEqual(await getEditableDraft(source.id), source)
  assert.ok(results.every(result => JSON.stringify(result.draft.contents) === JSON.stringify(source.contents)))
})

test('falha ao adicionar cópia aborta recuperação e mantém rascunho original', async () => {
  const source = await saveEditableDraft(createEditableDraft())
  const add = IDBObjectStore.prototype.add
  IDBObjectStore.prototype.add = function (...args: Parameters<IDBObjectStore['add']>) {
    if (this.name === 'drafts') throw new DOMException('Falha simulada na recuperação', 'QuotaExceededError')
    return add.apply(this, args)
  }
  try { await assert.rejects(recoverEditableDraft(source.id, source.updatedAt), /Falha simulada/) }
  finally { IDBObjectStore.prototype.add = add }
  assert.deepEqual(await getEditableDrafts(), [source])
})

test('rascunho legado personalizado não resolvido é preservado e não reinterpretado', async () => {
  const source = createEditableDraft({ templateId: 'custom-legacy', contents: { visual: { mode: 'visual', templateId: 'custom-legacy', values: { campo: 'Valor antigo' }, removedBlockIds: [], freeTextBlocks: ['Literal'], templateSnapshot: null }, freeText: { mode: 'free-text', text: 'Texto preservado' } } })
  const db = await openAppDatabase()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('drafts', 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
    tx.objectStore('drafts').add(source)
  })
  assert.match(draftRecoveryIssue(source) ?? '', /não resolvido/)
  await assert.rejects(recoverEditableDraft(source.id, source.updatedAt), /não resolvido/)
  assert.deepEqual(await getEditableDrafts(), [source])
})

test('recuperação explícita após purga não recria origem nem ocupa vaga até salvar versão', async () => {
  await saveDraft(createSchedule(), createVersion())
  const source = await saveEditableDraft(createEditableDraft())
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  await deleteScheduleAndVersions('schedule-1')
  const { draft } = await recoverEditableDraft(source.id, source.updatedAt)
  assert.equal((await getSchedules({ includeDeleted: true })).length, 0)
  assert.deepEqual(draft.contents, source.contents)
  assert.equal(await getSchedule('schedule-1'), undefined)
  assert.deepEqual(await getEditableDraft(source.id), source)
  await assert.rejects(saveDraft(createSchedule({ id: 'blocked' }), createVersion({ id: 'blocked-v', scheduleId: 'blocked' }), { newScheduleOnly: true, source: { scheduleId: 'schedule-1', versionId: 'version-1' } }), (error: unknown) => error instanceof StorageError && error.code === 'SOURCE_UNAVAILABLE')
  await saveDraft(createSchedule({ id: 'independent' }), createVersion({ id: 'independent-v', scheduleId: 'independent', content: draft.contents.visual! }), { newScheduleOnly: true })
  assert.equal((await getSchedules()).length, 1)
  assert.equal(await getSchedule('schedule-1'), undefined)
})

test('rascunhos persistidos nos dois modos são compatíveis com contrato de backup 5', async () => {
  const draft = createEditableDraft({ id: 'backup-draft', activeMode: 'free-text' })
  draft.contents.visual!.freeTextBlocks = ['  literal\r\n  ']
  draft.contents.freeText = { mode: 'free-text', text: '  texto\r\n  ' }
  const saved = await saveEditableDraft(draft)
  const payload = { format: BACKUP_FORMAT, formatVersion: BACKUP_FORMAT_VERSION, schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: saved.updatedAt, schedules: [], versions: [], customTemplates: [], drafts: await getEditableDrafts() }
  const result = validateBackupDocument(JSON.parse(JSON.stringify(payload)))
  assert.deepEqual(result.drafts, [saved])
  assert.deepEqual(await getEditableDrafts(), [saved])
  assert.deepEqual(await getSchedules({ includeDeleted: true }), [])
})

test('validar backup legado sem rascunhos não altera rascunhos persistidos', async () => {
  const draft = await saveEditableDraft(createEditableDraft())
  const result = validateBackupDocument({ format: BACKUP_FORMAT, formatVersion: BACKUP_FORMAT_VERSION, schemaVersion: 4,
    exportedAt: draft.updatedAt, schedules: [], versions: [], customTemplates: [] })
  assert.deepEqual(result.drafts, [])
  assert.deepEqual(await getEditableDrafts(), [draft])
})
test('05.03: exporta documento JSON schema 5 vazio e validavel', async () => {
  const backup = await createBackupDocument()
  assert.equal(backup.format, BACKUP_FORMAT)
  assert.equal(backup.formatVersion, BACKUP_FORMAT_VERSION)
  assert.equal(backup.schemaVersion, BACKUP_SCHEMA_VERSION)
  assert.ok(Number.isFinite(Date.parse(backup.exportedAt)))
  assert.deepEqual(backup.schedules, [])
  assert.deepEqual(backup.versions, [])
  assert.deepEqual(backup.customTemplates, [])
  assert.deepEqual(backup.drafts, [])
  assert.deepEqual(validateBackupDocument(JSON.parse(JSON.stringify(backup))), backup)
})

test('05.03: exporta lixeira, versoes, modelo e rascunho sem alterar o IndexedDB', async () => {
  const schedule = createSchedule({ name: 'Programação 🕊️' })
  const version = createVersion({ content: { mode: 'free-text', text: '  Ação\r\n  ' } })
  await saveDraft(schedule, version)
  await markScheduleDeleted(schedule.id, '2026-10-23T00:00:00.000Z')

  const definition = { ...createEmptyTemplate('custom-backup-0503'), name: 'Modelo exportável', blocks: [createBlock('text', 'campo')] }
  const custom = makeCustomTemplateRecord(definition)
  await saveManagedCustomTemplate(custom, null)
  const draft = await saveEditableDraft(createEditableDraft({ id: 'draft-export-0503', templateId: null, activeMode: 'free-text', contents: { visual: null, freeText: { mode: 'free-text', text: '  Texto com espaço\r\n🕊️  ' } } }))
  const beforeSchedules = await getSchedules({ includeDeleted: true })
  const beforeVersions = await getScheduleVersions(schedule.id, { includeDeleted: true })
  const beforeTemplates = await getCustomTemplates()
  const beforeDrafts = await getEditableDrafts()

  const backup = await createBackupDocument()
  const parsed = validateBackupDocument(JSON.parse(JSON.stringify(backup)))
  assert.deepEqual(parsed.schedules, beforeSchedules)
  assert.deepEqual(parsed.versions, beforeVersions)
  assert.deepEqual(parsed.customTemplates, beforeTemplates)
  assert.deepEqual(parsed.drafts, beforeDrafts)
  assert.equal(parsed.schedules[0].deletedAt, '2026-10-23T00:00:00.000Z')
  assert.equal(parsed.versions[0].content.mode, 'free-text')
  assert.equal(parsed.drafts[0].contents.freeText?.text, '  Texto com espaço\r\n🕊️  ')
  assert.deepEqual(parsed.drafts[0], draft)
  assert.deepEqual(await getSchedules({ includeDeleted: true }), beforeSchedules)
  assert.deepEqual(await getScheduleVersions(schedule.id, { includeDeleted: true }), beforeVersions)
  assert.deepEqual(await getCustomTemplates(), beforeTemplates)
  assert.deepEqual(await getEditableDrafts(), beforeDrafts)
})

test('05.03: aborta exportacao invalida sem modificar os registros', async () => {
  const db = await openAppDatabase()
  const invalid = { id: 'invalid-export', name: 'Registro inválido', createdAt: 'incorreto', updatedAt: 'incorreto', deletedAt: null }
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction('schedules', 'readwrite')
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error ?? new Error('Falha na preparacao do teste'))
    tx.objectStore('schedules').add(invalid)
  })
  await assert.rejects(createBackupDocument(), (error: unknown) => error instanceof Error && error.name === 'BackupValidationError')
  const tx = db.transaction('schedules', 'readonly')
  const request = tx.objectStore('schedules').get('invalid-export')
  const saved = await new Promise<unknown>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
  assert.deepEqual(saved, invalid)
})
test('05.04: backup vazio validado produz contagens zeradas sem alterar o banco', async () => {
  const backup = await createBackupDocument()
  const preview = await analyzeBackupJson(JSON.stringify(backup))
  assert.equal(preview.sourceSchemaVersion, 5)
  assert.deepEqual(preview.items, [])
  assert.deepEqual(preview.conflicts, [])
  for (const name of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(preview.counts[name], { total: 0, new: 0, identical: 0, conflict: 0 })
  }
  assert.deepEqual((await createBackupDocument()).schedules, [])
})

test('05.04: identifica as quatro colecoes como identicas, incluindo itens da lixeira', async () => {
  const schedule = createSchedule()
  await saveDraft(schedule, createVersion())
  await markVersionDeleted('version-1', '2026-10-23T00:00:00.000Z')
  await markScheduleDeleted(schedule.id, '2026-10-23T01:00:00.000Z')
  const definition = { ...createEmptyTemplate('custom-0504'), name: 'Modelo fictício', blocks: [createBlock('text', 'campo')] }
  await saveManagedCustomTemplate(makeCustomTemplateRecord(definition), null)
  await saveEditableDraft(createEditableDraft({ id: 'backup-draft-0504' }))
  const backup = await createBackupDocument()
  const preview = await analyzeBackupDocument(structuredClone(backup))
  for (const name of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(preview.counts[name], { total: 1, new: 0, identical: 1, conflict: 0 })
  }
  assert.deepEqual(preview.conflicts, [])
  const after = await createBackupDocument()
  assert.deepEqual(after.schedules, backup.schedules)
  assert.deepEqual(after.versions, backup.versions)
  assert.deepEqual(after.customTemplates, backup.customTemplates)
  assert.deepEqual(after.drafts, backup.drafts)
})

test('05.04: classifica novos e conflitos por ID sem substituir originais', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: '  Original\r\n' } }))
  const saved = await createBackupDocument()
  const incoming = structuredClone(saved)
  incoming.schedules[0].name = 'Nome do arquivo'
  incoming.versions[0].content = { mode: 'free-text', text: '  Texto alterado\r\n' }
  incoming.schedules.push(createSchedule({ id: 'schedule-new', name: 'Novo programa' }))
  incoming.versions.push(createVersion({ id: 'version-new', scheduleId: 'schedule-new', content: { mode: 'free-text', text: 'Novo texto' } }))
  const preview = await analyzeBackupDocument(incoming)
  assert.deepEqual(preview.counts.schedules, { total: 2, new: 1, identical: 0, conflict: 1 })
  assert.deepEqual(preview.counts.versions, { total: 2, new: 1, identical: 0, conflict: 1 })
  assert.deepEqual(preview.conflicts.map(item => `${item.collection}:${item.id}`), [
    'schedules:schedule-1', 'versions:version-1',
  ])
  const after = await createBackupDocument()
  assert.deepEqual(after.schedules, saved.schedules)
  assert.deepEqual(after.versions, saved.versions)
})

test('05.04: ignora ordem de chaves no conteudo e respeita texto literal', async () => {
  const draft = createEditableDraft({ id: 'draft-order-0504' })
  draft.contents.visual!.values = { z: 'Z', a: 'A' }
  await saveEditableDraft(draft)
  const backup = await createBackupDocument()
  const reordered = structuredClone(backup)
  reordered.drafts[0].contents.visual!.values = { a: 'A', z: 'Z' }
  assert.equal((await analyzeBackupDocument(reordered)).counts.drafts.identical, 1)
  reordered.drafts[0].contents.visual!.freeTextBlocks = ['  conteúdo literal\r\n  ']
  assert.equal((await analyzeBackupDocument(reordered)).counts.drafts.conflict, 1)
  assert.deepEqual((await createBackupDocument()).drafts, backup.drafts)
})

test('05.04: schema legado sem drafts nao apaga rascunho local', async () => {
  const draft = await saveEditableDraft(createEditableDraft({ id: 'local-only-0504' }))
  const empty = await createBackupDocument()
  const { drafts: _unused, ...legacy } = empty
  assert.deepEqual(_unused, [draft])
  const preview = await analyzeBackupDocument({ ...legacy, schemaVersion: 4 })
  assert.equal(preview.sourceSchemaVersion, 4)
  assert.deepEqual(preview.counts.drafts, { total: 0, new: 0, identical: 0, conflict: 0 })
  assert.deepEqual(await getEditableDrafts(), [draft])
})

test('05.04: arquivo malformado, versao incompativel e referencia ausente sao rejeitados', async () => {
  await assert.rejects(analyzeBackupJson(' { "format": '), /JSON inválido/)
  await assert.rejects(analyzeBackupJson(' \uFEFF '), /vazio/)
  const backup = await createBackupDocument()
  await assert.rejects(analyzeBackupDocument({ ...backup, schemaVersion: 999 }),
    (error: unknown) => error instanceof Error && error.name === 'BackupValidationError')
  await assert.rejects(analyzeBackupDocument({ ...backup, versions: [createVersion()] }),
    (error: unknown) => error instanceof Error && error.name === 'BackupValidationError')
  assert.deepEqual((await createBackupDocument()).schedules, [])
  assert.deepEqual((await createBackupDocument()).versions, [])
})

test('05.05: sem decisão explícita mantém conflitos pendentes, com proteção local', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Original local' } }))
  const before = await createBackupDocument()
  const incoming = structuredClone(before)
  incoming.schedules[0].name = 'Nome do backup'
  incoming.versions[0].content = { mode: 'free-text', text: 'Texto do backup' }
  const analysis = await analyzeBackupDocument(incoming)
  const preview = prepareBackupResolution(analysis, {})
  assert.equal(preview.total, 2)
  assert.equal(preview.reviewed, 0)
  assert.equal(preview.unresolved, 2)
  assert.equal(preview.ready, false)
  assert.deepEqual(preview.decisions, [])
  assert.deepEqual((await createBackupDocument()).versions, before.versions)
})

test('05.05: exige escolha por conflito antes de concluir a prévia', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Original' } }))
  const existing = await createBackupDocument()
  const incoming = structuredClone(existing)
  incoming.schedules[0].name = 'Novo nome'
  incoming.versions[0].content = { mode: 'free-text', text: 'Alterado' }
  const analysis = await analyzeBackupDocument(incoming)
  const first = backupConflictKey(analysis.conflicts[0])
  const second = backupConflictKey(analysis.conflicts[1])
  const partial = prepareBackupResolution(analysis, { [first]: 'local' })
  assert.equal(partial.ready, false)
  assert.equal(partial.unresolved, 1)
  assert.equal(partial.keepLocal, 1)
  const complete = prepareBackupResolution(analysis, { [first]: 'local', [second]: 'backup' })
  assert.equal(complete.ready, true)
  assert.equal(complete.reviewed, 2)
  assert.equal(complete.keepLocal, 1)
  assert.equal(complete.useBackup, 1)
  assert.deepEqual((await createBackupDocument()).schedules, existing.schedules)
})

test('05.05: IDs iguais em coleções diferentes têm decisões independentes', () => {
  const analysis = { conflicts: [
    { collection: 'schedules' as const, id: 'same-id', status: 'conflict' as const },
    { collection: 'drafts' as const, id: 'same-id', status: 'conflict' as const },
  ] }
  const a = backupConflictKey(analysis.conflicts[0])
  const b = backupConflictKey(analysis.conflicts[1])
  assert.notEqual(a, b)
  assert.equal(prepareBackupResolution(analysis, { [a]: 'local' }).unresolved, 1)
  assert.equal(prepareBackupResolution(analysis, { [a]: 'local', [b]: 'backup' }).ready, true)
})

test('05.05: escolha inválida não autoriza resolução', () => {
  const analysis = { conflicts: [{ collection: 'versions' as const, id: 'v', status: 'conflict' as const }] }
  const key = backupConflictKey(analysis.conflicts[0])
  const result = prepareBackupResolution(analysis, { [key]: 'overwrite' as never })
  assert.equal(result.ready, false)
  assert.equal(result.unresolved, 1)
})

test('05.05: compara campos e valores sem confundir ordem de propriedades', () => {
  const local = { name: 'Original', content: { b: 2, a: 1 }, deletedAt: null }
  const imported = { deletedAt: '2026-11-20T12:00:00.000Z', content: { a: 1, b: 2 }, name: 'Alterado' }
  const result = describeBackupDifference(local, imported)
  assert.equal(result.total, 2)
  assert.deepEqual(result.visible.map(item => item.field), ['deletedAt', 'name'])
  assert.ok(result.visible[1].local.includes('Original'))
  assert.ok(result.visible[1].backup.includes('Alterado'))
})

test('05.05: limita trechos de diferença e mantém números de campos reais', () => {
  const original = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`f${i}`, 'x'.repeat(500)]))
  const changed = Object.fromEntries(Array.from({ length: 15 }, (_, i) => [`f${i}`, 'y'.repeat(500)]))
  const result = describeBackupDifference(original, changed)
  assert.equal(result.total, 15)
  assert.equal(result.visible.length, 12)
  assert.ok(result.visible.every(item => item.local.length <= 181 && item.backup.length <= 181))
})

test('05.05: conflitos exibem campos alterados, sem armazenar ou sobrescrever registros', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: '  Ação\r\n' } }))
  const local = await createBackupDocument()
  const incoming = structuredClone(local)
  incoming.versions[0].content = { mode: 'free-text', text: '  Outra ação\r\n' }
  const preview = await analyzeBackupDocument(incoming)
  assert.equal(preview.conflicts.length, 1)
  assert.equal(preview.conflicts[0].differenceCount, 1)
  assert.equal(preview.conflicts[0].differences?.[0].field, 'content')
  assert.ok(preview.conflicts[0].differences?.[0].local.includes('Ação'))
  assert.ok(preview.conflicts[0].differences?.[0].backup.includes('Outra ação'))
  assert.deepEqual((await createBackupDocument()).versions, local.versions)
})
test('05.05: prévia longa alcança a primeira diferença fora do prefixo inicial', () => {
  const prefix = 'A'.repeat(320)
  const result = describeBackupDifference(
    { content: { mode: 'free-text', text: `${prefix}LOCAL` } },
    { content: { mode: 'free-text', text: `${prefix}BACKUP` } },
  )
  assert.equal(result.total, 1)
  assert.equal(result.visible[0].field, 'content')
  assert.ok(result.visible[0].local.includes('LOCAL'))
  assert.ok(result.visible[0].backup.includes('BACKUP'))
  assert.ok(result.visible[0].local.length <= 180)
  assert.ok(result.visible[0].backup.length <= 180)
})
// 05.06: importação real é exercitada exclusivamente com fake-indexeddb descartável.
async function insertSyntheticRecords(storeName: 'schedules' | 'versions', records: unknown[]): Promise<void> {
  const db = await openAppDatabase()
  const tx = db.transaction(storeName, 'readwrite')
  const completed = new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve()
    tx.onabort = () => reject(tx.error)
    tx.onerror = () => reject(tx.error)
  })
  for (const record of records) tx.objectStore(storeName).add(record)
  await completed
}

test('05.06: exige autorização explícita inclusive sem conflitos', async () => {
  const json = JSON.stringify(await createBackupDocument())
  const analysis = await analyzeBackupJson(json)
  await assert.rejects(importBackupJson(json, analysis, {}, false),
    (error: unknown) => error instanceof BackupImportError && error.code === 'NOT_CONFIRMED')
  assert.deepEqual(await createBackupDocument().then(result => result.schedules), [])
  assert.deepEqual(await importBackupJson(json, analysis, {}, true), { added: 0, replaced: 0, keptLocal: 0, identical: 0 })
})

test('05.06: restaura as quatro coleções em uma transação, preservando snapshots e lixeira', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: '  Original\r\n  ' } }))
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const template = makeCustomTemplateRecord({ ...createEmptyTemplate('custom-import-0506'), name: 'Teste', blocks: [createBlock('text', 'campo')] })
  await saveManagedCustomTemplate(template, null)
  await saveEditableDraft(createEditableDraft({ id: 'draft-import-0506' }))
  const original = await createBackupDocument()
  await closeAppDatabase()
  await deleteDatabase()
  const json = JSON.stringify(original)
  const analysis = await analyzeBackupJson(json)
  assert.equal(analysis.conflicts.length, 0)
  const result = await importBackupJson(json, analysis, {}, true)
  assert.deepEqual(result, { added: 4, replaced: 0, keptLocal: 0, identical: 0 })
  const restored = await createBackupDocument()
  for (const name of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(restored[name], original[name])
  }
  const repeat = await analyzeBackupJson(json)
  assert.deepEqual(await importBackupJson(json, repeat, {}, true), { added: 0, replaced: 0, keptLocal: 0, identical: 4 })
})

test('05.06: mescla novos, mantém local escolhido e aplica somente backup autorizado', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Texto local' } }))
  const original = await createBackupDocument()
  const incoming = structuredClone(original)
  incoming.schedules[0].name = 'Nome do backup'
  incoming.versions[0].content = { mode: 'free-text', text: 'Texto do backup' }
  incoming.schedules.push(createSchedule({ id: 'schedule-new-0506', name: 'Novo registro' }))
  const json = JSON.stringify(incoming)
  const analysis = await analyzeBackupJson(json)
  const choices = Object.fromEntries(analysis.conflicts.map(item => [
    backupConflictKey(item), item.collection === 'schedules' ? 'local' : 'backup',
  ])) as BackupConflictChoices
  const result = await importBackupJson(json, analysis, choices, true)
  assert.deepEqual(result, { added: 1, replaced: 1, keptLocal: 1, identical: 0 })
  const after = await createBackupDocument()
  assert.equal(after.schedules.find(item => item.id === 'schedule-1')?.name, original.schedules[0].name)
  assert.equal(after.schedules.find(item => item.id === 'schedule-new-0506')?.name, 'Novo registro')
  assert.deepEqual(after.versions[0].content, { mode: 'free-text', text: 'Texto do backup' })
})

test('05.06: decisão ausente ou escolha inválida não inicia gravação', async () => {
  await saveDraft(createSchedule(), createVersion())
  const original = await createBackupDocument()
  const incoming = structuredClone(original)
  incoming.schedules[0].name = 'Outro nome'
  const json = JSON.stringify(incoming)
  const analysis = await analyzeBackupJson(json)
  await assert.rejects(importBackupJson(json, analysis, {}, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'UNRESOLVED')
  assert.deepEqual((await createBackupDocument()).schedules, original.schedules)
})

test('05.06: detecta edição local concorrente depois da prévia e não importa parcialmente', async () => {
  await saveDraft(createSchedule(), createVersion())
  const original = await createBackupDocument()
  const incoming = structuredClone(original)
  incoming.schedules[0].name = 'Nome de backup'
  const json = JSON.stringify(incoming)
  const analysis = await analyzeBackupJson(json)
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const changed = await createBackupDocument()
  const key = backupConflictKey(analysis.conflicts[0])
  await assert.rejects(importBackupJson(json, analysis, { [key]: 'backup' }, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'STALE')
  assert.deepEqual((await createBackupDocument()).schedules, changed.schedules)
})

test('05.06: rejeita arquivo alterado depois da análise', async () => {
  const original = await createBackupDocument()
  const json = JSON.stringify(original)
  const preview = await analyzeBackupJson(json)
  const edited = JSON.stringify({ ...original, exportedAt: '2026-11-21T12:00:00.000Z' })
  await assert.rejects(importBackupJson(edited, preview, {}, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'STALE')
  assert.deepEqual((await createBackupDocument()).schedules, [])
})

test('05.06: limite de dez cronogramas ativos impede mesclagem integralmente', async () => {
  await insertSyntheticRecords('schedules', Array.from({ length: 10 }, (_, i) => createSchedule({ id: `existing-${i}` })))
  const before = await createBackupDocument()
  const incoming = { ...before, schedules: [createSchedule({ id: 'overflow-0506' })], versions: [] }
  const json = JSON.stringify(incoming)
  const preview = await analyzeBackupJson(json)
  await assert.rejects(importBackupJson(json, preview, {}, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'LIMIT')
  assert.deepEqual((await createBackupDocument()).schedules, before.schedules)
})

test('05.06: limite de dez versões ativas impede a décima primeira', async () => {
  await saveDraft(createSchedule(), createVersion())
  await insertSyntheticRecords('versions', Array.from({ length: 9 }, (_, i) => createVersion({ id: `extra-${i}` })))
  const before = await createBackupDocument()
  const incoming = { ...before, versions: [createVersion({ id: 'overflow-version-0506' })] }
  const json = JSON.stringify(incoming)
  const preview = await analyzeBackupJson(json)
  await assert.rejects(importBackupJson(json, preview, {}, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'LIMIT')
  assert.deepEqual((await createBackupDocument()).versions, before.versions)
})

test('05.06: falha de escrita na segunda coleção reverte a primeira na mesma transação', async () => {
  await saveDraft(createSchedule(), createVersion())
  const before = await createBackupDocument()
  const incoming = structuredClone(before)
  incoming.schedules[0].name = 'Tentativa de sobrescrita'
  incoming.versions[0].content = { mode: 'free-text', text: 'Alteração na segunda store' }
  const json = JSON.stringify(incoming)
  const preview = await analyzeBackupJson(json)
  const choices = Object.fromEntries(preview.conflicts.map(item => [backupConflictKey(item), 'backup'])) as BackupConflictChoices
  const originalPut = IDBObjectStore.prototype.put
  let injected = false
  IDBObjectStore.prototype.put = function (this: IDBObjectStore, value: unknown) {
    const request = originalPut.call(this, value)
    if (this.name === 'versions' && !injected) {
      injected = true
      this.transaction.abort()
    }
    return request
  }
  try {
    await assert.rejects(importBackupJson(json, preview, choices, true))
  } finally {
    IDBObjectStore.prototype.put = originalPut
  }
  assert.equal(injected, true)
  const after = await createBackupDocument()
  assert.deepEqual(after.schedules, before.schedules)
  assert.deepEqual(after.versions, before.versions)
})

test('05.06: limita JSON a dezesseis MiB sem tocar nos dados locais', async () => {
  const json = JSON.stringify(await createBackupDocument())
  const analysis = await analyzeBackupJson(json)
  await assert.rejects(importBackupJson(' '.repeat(MAX_BACKUP_JSON_BYTES + 1), analysis, {}, true),
    (error: unknown) => error instanceof BackupImportError && error.code === 'FILE_TOO_LARGE')
  assert.deepEqual((await createBackupDocument()).schedules, [])
})

test('05.06: schema legado sem drafts nunca elimina rascunhos do dispositivo', async () => {
  const draft = await saveEditableDraft(createEditableDraft({ id: 'keep-local-draft-0506' }))
  const local = await createBackupDocument()
  const { drafts: _omitted, ...withoutDrafts } = local
  assert.deepEqual(_omitted, [draft])
  const json = JSON.stringify({ ...withoutDrafts, schemaVersion: 4 })
  const preview = await analyzeBackupJson(json)
  const result = await importBackupJson(json, preview, {}, true)
  assert.equal(result.added, 0)
  assert.deepEqual(await getEditableDrafts(), [draft])
})
test('05.07: exporta quatro coleções criptografadas e recupera o schema 5 sem modificar o banco', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Texto privado 05.07 — ação' } }))
  const template = makeCustomTemplateRecord({ ...createEmptyTemplate('custom-encrypted-0507'), name: 'Teste', blocks: [createBlock('text', 'campo')] })
  await saveManagedCustomTemplate(template, null)
  await saveEditableDraft(createEditableDraft({ id: 'draft-encrypted-0507' }))
  const before = await createBackupDocument()
  const password = 'senha-teste-protegida-0507'
  const output = await createEncryptedBackupDownload(password)
  assert.match(output.filename, /^cronossom-backup-protegido-.*\.json$/)
  const envelope = JSON.parse(output.contents)
  assert.equal(envelope.type, 'sonoplastia-encrypted-backup')
  assert.equal(envelope.kdf.iterations, 600_000)
  assert.equal(envelope.cipher.name, 'AES-GCM')
  assert.equal(envelope.cipher.keyLength, 256)
  assert.equal(envelope.cipher.tagLength, 128)
  assert.equal(output.contents.includes('Texto privado 05.07'), false)
  const decrypted = validateBackupDocument(await decryptBackup(output.contents, password))
  assert.equal(decrypted.schemaVersion, 5)
  for (const name of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(decrypted[name], before[name])
    assert.deepEqual((await createBackupDocument())[name], before[name])
  }
})

test('05.07: exportações independentes usam salt e IV diferentes sem revelar texto ou senha', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'SEGREDO-FICTICIO-0507' } }))
  const password = 'senha-teste-aleatoria-0507'
  const first = await createEncryptedBackupDownload(password)
  const second = await createEncryptedBackupDownload(password)
  const a = JSON.parse(first.contents)
  const b = JSON.parse(second.contents)
  assert.notEqual(a.kdf.salt, b.kdf.salt)
  assert.notEqual(a.cipher.iv, b.cipher.iv)
  for (const encrypted of [first.contents, second.contents]) {
    assert.equal(encrypted.includes('SEGREDO-FICTICIO-0507'), false)
    assert.equal(encrypted.includes(password), false)
    const restored = validateBackupDocument(await decryptBackup(encrypted, password))
    assert.equal(restored.versions[0].content.mode, 'free-text')
  }
})

test('05.07: senha errada ou envelope adulterado não revelam conteúdo nem alteram registros', async () => {
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Dado local 0507' } }))
  const before = await createBackupDocument()
  const exported = await createEncryptedBackupDownload('senha-teste-segura-0507')
  await assert.rejects(decryptBackup(exported.contents, 'senha-completamente-errada'), { code: 'DECRYPTION_FAILED' })
  const envelope = JSON.parse(exported.contents)
  envelope.ciphertext = (envelope.ciphertext[0] === 'A' ? 'B' : 'A') + envelope.ciphertext.slice(1)
  await assert.rejects(decryptBackup(envelope, 'senha-teste-segura-0507'), { code: 'DECRYPTION_FAILED' })
  for (const name of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual((await createBackupDocument())[name], before[name])
  }
})

test('05.07: senhas fora do intervalo são rejeitadas sem exportação', async () => {
  await assert.rejects(createEncryptedBackupDownload('curta'), { code: 'INVALID_PASSWORD' })
  await assert.rejects(createEncryptedBackupDownload('x'.repeat(1025)), { code: 'INVALID_PASSWORD' })
  assert.deepEqual((await createBackupDocument()).schedules, [])
})
// 05.08: valida a junção entre envelope e importador atômico com fake-indexeddb descartável.
test('05.08: restaura envelope com quatro coleções somente após confirmação', async () => {
  const { analyzeEncryptedBackupText } = await import('../../src/backup/importEncryptedBackup.ts')
  const password = 'senha-para-restauracao-0508'
  await saveDraft(createSchedule(), createVersion({ content: { mode: 'free-text', text: 'Ação e fé\r\n  0508' } }))
  const template = makeCustomTemplateRecord({ ...createEmptyTemplate('custom-encrypted-0508'), name: 'Teste', blocks: [createBlock('text', 'campo')] })
  await saveManagedCustomTemplate(template, null)
  await saveEditableDraft(createEditableDraft({ id: 'draft-0508' }))
  const original = await createBackupDocument()
  const exported = await createEncryptedBackupDownload(password)
  await closeAppDatabase()
  await deleteDatabase()
  const { json, analysis } = await analyzeEncryptedBackupText(exported.contents, password)
  assert.equal(analysis.conflicts.length, 0)
  assert.deepEqual((await createBackupDocument()).schedules, [])
  await assert.rejects(importBackupJson(json, analysis, {}, false), { code: 'NOT_CONFIRMED' })
  assert.deepEqual(await importBackupJson(json, analysis, {}, true), { added: 4, replaced: 0, keptLocal: 0, identical: 0 })
  const restored = await createBackupDocument()
  for (const collection of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(restored[collection], original[collection])
  }
})

test('05.08: senha errada e envelope adulterado não alteram nenhum registro local', async () => {
  const { analyzeEncryptedBackupText } = await import('../../src/backup/importEncryptedBackup.ts')
  await saveDraft(createSchedule(), createVersion())
  const before = await createBackupDocument()
  const password = 'senha-para-restauracao-0508'
  const encrypted = await createEncryptedBackupDownload(password)
  await assert.rejects(analyzeEncryptedBackupText(encrypted.contents, 'senha-errada-0508'), { code: 'DECRYPTION_FAILED' })
  const envelope = JSON.parse(encrypted.contents)
  envelope.ciphertext = (envelope.ciphertext[0] === 'A' ? 'B' : 'A') + envelope.ciphertext.slice(1)
  await assert.rejects(analyzeEncryptedBackupText(JSON.stringify(envelope), password), { code: 'DECRYPTION_FAILED' })
  const after = await createBackupDocument()
  for (const collection of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(after[collection], before[collection])
  }
})

test('05.08: conflitos e concorrência continuam protegidos pelo importador da 05.06', async () => {
  const { analyzeEncryptedBackupText } = await import('../../src/backup/importEncryptedBackup.ts')
  const { encryptBackup, serializeEncryptedBackup } = await import('../../src/backup/crypto.ts')
  const password = 'senha-para-restauracao-0508'
  await saveDraft(createSchedule(), createVersion())
  const before = await createBackupDocument()
  const incoming = structuredClone(before)
  incoming.schedules[0].name = 'Nome vindo do backup protegido'
  const encrypted = serializeEncryptedBackup(await encryptBackup(incoming, password))
  const { json, analysis } = await analyzeEncryptedBackupText(encrypted, password)
  assert.equal(analysis.conflicts.length, 1)
  await assert.rejects(importBackupJson(json, analysis, {}, true), { code: 'UNRESOLVED' })
  await markScheduleDeleted('schedule-1', '2026-10-23T00:00:00.000Z')
  const changed = await createBackupDocument()
  await assert.rejects(importBackupJson(json, analysis, { [backupConflictKey(analysis.conflicts[0])]: 'backup' }, true), { code: 'STALE' })
  const after = await createBackupDocument()
  for (const collection of ['schedules', 'versions', 'customTemplates', 'drafts'] as const) {
    assert.deepEqual(after[collection], changed[collection])
  }
})

test('05.08: recusa arquivo inválido, excedente e payload incompatível antes da gravação', async () => {
  const { analyzeEncryptedBackupText } = await import('../../src/backup/importEncryptedBackup.ts')
  const { encryptBackup, serializeEncryptedBackup } = await import('../../src/backup/crypto.ts')
  const password = 'senha-para-restauracao-0508'
  const before = await createBackupDocument()
  await assert.rejects(analyzeEncryptedBackupText('{inválido', password), { code: 'INVALID_ENVELOPE' })
  await assert.rejects(analyzeEncryptedBackupText('x'.repeat(24 * 1024 * 1024 + 1), password), { code: 'ENVELOPE_TOO_LARGE' })
  const incompatible = serializeEncryptedBackup(await encryptBackup({ ...before, schemaVersion: 999 }, password))
  await assert.rejects(analyzeEncryptedBackupText(incompatible, password))
  assert.deepEqual((await createBackupDocument()).schedules, before.schedules)
})
