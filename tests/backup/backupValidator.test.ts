import assert from 'node:assert/strict'
import test from 'node:test'

import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  BACKUP_SCHEMA_VERSION,
  BackupValidationError,
  type EditableDraftRecord,
} from '../../src/backup/backupSchema.ts'
import { validateBackupDocument } from '../../src/backup/backupValidator.ts'
import { captureTemplateSnapshot, legacyOfficialSnapshot } from '../../src/templates/templateSnapshot.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import { formatWhatsAppSchedule } from '../../src/formatter/whatsappFormatter.ts'

function makeBackup() {
  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: '2026-10-22T14:00:00.000Z',
    schedules: [
      {
        id: 'schedule-1',
        name: 'Culto de sábado',
        createdAt: '2026-10-20T10:00:00.000Z',
        updatedAt: '2026-10-21T10:00:00.000Z',
        deletedAt: null,
      },
    ],
    versions: [
      {
        id: 'version-1',
        scheduleId: 'schedule-1',
        date: '2026-10-24',

        content: {
          mode: 'visual',
          templateId: 'saturday',
          values: { hymn: 'Hino de exemplo' },
          removedBlockIds: [],
          freeTextBlocks: [] as string[],
          templateSnapshot: legacyOfficialSnapshot('saturday'),
        },
        sourceTemplateId: 'saturday',
        createdAt: '2026-10-21T10:00:00.000Z',
      },
    ],
    drafts: [] as EditableDraftRecord[],
    customTemplates: [
      {
        id: 'custom-1',
        name: 'Modelo personalizado',
        description: '',
        definition: { blocks: [] },
        createdAt: '2026-10-20T10:00:00.000Z',
        updatedAt: '2026-10-20T10:00:00.000Z',
      },
    ],
  }
}

function expectValidationError(value: unknown, code: string) {
  assert.throws(
    () => validateBackupDocument(value),
    (error: unknown) =>
      error instanceof BackupValidationError && error.code === code,
  )
}

test('rejects unsupported backup format versions', () => {
  const backup = makeBackup()
  ;(backup as { formatVersion: number }).formatVersion = 999

  expectValidationError(backup, 'UNSUPPORTED_VERSION')
})

test('rejects missing required collections', () => {
  const backup = makeBackup()
  delete (backup as { schedules?: unknown }).schedules

  expectValidationError(backup, 'INVALID_FIELD')
})

test('rejects collections with the wrong type', () => {
  const backup = makeBackup()
  ;(backup as { versions: unknown }).versions = {}

  expectValidationError(backup, 'INVALID_FIELD')
})

test('rejects records missing required fields', () => {
  const backup = makeBackup()
  delete (backup.schedules[0] as { name?: string }).name

  expectValidationError(backup, 'INVALID_FIELD')
})

test('rejects the entire backup when a later record is invalid', () => {
  const backup = makeBackup()
  backup.schedules.push({
    ...backup.schedules[0],
    id: 'schedule-2',
    name: '',
  })

  assert.throws(
    () => validateBackupDocument(backup),
    (error: unknown) =>
      error instanceof BackupValidationError &&
      error.code === 'INVALID_FIELD',
  )
})
test('accepts a valid backup and returns its main collections', () => {
  const result = validateBackupDocument(makeBackup())

  assert.equal(result.schedules.length, 1)
  assert.equal(result.versions.length, 1)
  assert.equal(result.customTemplates.length, 1)
  assert.equal(result.versions[0].scheduleId, result.schedules[0].id)
})

test('accepts a valid backup with empty collections', () => {
  const backup = makeBackup()
  backup.schedules = []
  backup.versions = []
  backup.customTemplates = []

  const result = validateBackupDocument(backup)

  assert.deepEqual(result.schedules, [])
  assert.deepEqual(result.versions, [])
  assert.deepEqual(result.customTemplates, [])
  assert.deepEqual(result.drafts, [])
})

test('rejects a non-object document', () => {
  expectValidationError(null, 'INVALID_FIELD')
})

test('rejects an unknown backup format', () => {
  const backup = makeBackup()
  ;(backup as { format: string }).format = 'unknown-format'

  expectValidationError(backup, 'INVALID_DOCUMENT')
})

test('rejects unsupported schema versions', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 999

  expectValidationError(backup, 'UNSUPPORTED_VERSION')
})

test('rejects duplicate schedule IDs', () => {
  const backup = makeBackup()
  backup.schedules.push({ ...backup.schedules[0] })

  expectValidationError(backup, 'DUPLICATE_ID')
})

test('rejects duplicate version IDs', () => {
  const backup = makeBackup()
  backup.versions.push({ ...backup.versions[0] })

  expectValidationError(backup, 'DUPLICATE_ID')
})

test('rejects versions referencing missing schedules', () => {
  const backup = makeBackup()
  backup.versions[0].scheduleId = 'missing-schedule'

  expectValidationError(backup, 'MISSING_REFERENCE')
})

test('rejects impossible calendar dates', () => {
  const backup = makeBackup()
  backup.versions[0].date = '2026-02-30'

  expectValidationError(backup, 'INVALID_DATE')
})

test('accepts schema 2 without legacy version fields', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 2
  delete (backup.versions[0].content as { templateSnapshot?: unknown }).templateSnapshot
  const result = validateBackupDocument(backup)

  assert.equal(result.schemaVersion, 5)
  assert.ok(result.versions[0].content.mode === 'visual' && result.versions[0].content.templateSnapshot)
  assert.equal('status' in result.versions[0], false)
  assert.equal('finalizedAt' in result.versions[0], false)
})

test('accepts schema 1 and normalizes legacy version fields', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 1
  delete (backup.versions[0].content as { templateSnapshot?: unknown }).templateSnapshot
  ;(backup.versions[0] as Record<string, unknown>).status = 'finalized'
  ;(backup.versions[0] as Record<string, unknown>).finalizedAt =
    '2026-10-22T10:00:00.000Z'

  const result = validateBackupDocument(backup)

  assert.equal(result.schemaVersion, 5)
  assert.equal('status' in result.versions[0], false)
  assert.equal('finalizedAt' in result.versions[0], false)
})

test('rejects inconsistent legacy finalization data in schema 1', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 1
  ;(backup.versions[0] as Record<string, unknown>).status = 'finalized'
  ;(backup.versions[0] as Record<string, unknown>).finalizedAt = null

  expectValidationError(backup, 'INVALID_STATE')
})

test('rejects unknown content modes', () => {
  const backup = makeBackup()
  backup.versions[0].content = {
    mode: 'unknown',
  } as never

  expectValidationError(backup, 'INVALID_FIELD')
})

test('rejects update timestamps earlier than creation timestamps', () => {
  const backup = makeBackup()
  backup.schedules[0].updatedAt = '2026-10-19T10:00:00.000Z'

  expectValidationError(backup, 'INVALID_STATE')
})
test('accepts leap-day dates in leap years', () => {
  const backup = makeBackup()
  backup.versions[0].date = '2024-02-29'

  assert.equal(validateBackupDocument(backup).versions[0].date, '2024-02-29')
})

test('rejects February 29 in a non-leap year', () => {
  const backup = makeBackup()
  backup.versions[0].date = '2023-02-29'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects invalid timestamp hours', () => {
  const backup = makeBackup()
  backup.schedules[0].createdAt = '2026-10-20T24:00:00Z'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects invalid timestamp minutes', () => {
  const backup = makeBackup()
  backup.schedules[0].createdAt = '2026-10-20T10:60:00Z'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects invalid timestamp seconds', () => {
  const backup = makeBackup()
  backup.schedules[0].createdAt = '2026-10-20T10:00:60Z'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects invalid timezone offset components', () => {
  const backup = makeBackup()
  backup.exportedAt = '2026-10-22T14:00:00+01:60'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects timestamps without an explicit timezone', () => {
  const backup = makeBackup()
  backup.exportedAt = '2026-10-22T14:00:00'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects impossible dates in timestamps', () => {
  const backup = makeBackup()
  backup.exportedAt = '2026-02-30T14:00:00Z'

  expectValidationError(backup, 'INVALID_DATE')
})

test('rejects blank IDs', () => {
  const backup = makeBackup()
  backup.schedules[0].id = '   '

  expectValidationError(backup, 'INVALID_FIELD')
})

test('rejects a missing sourceTemplateId field', () => {
  const backup = makeBackup()
  delete (backup.versions[0] as { sourceTemplateId?: string | null }).sourceTemplateId

  expectValidationError(backup, 'INVALID_FIELD')
})

test('returns validated content without retaining unrelated properties', () => {
  const backup = makeBackup()
  ;(backup.schedules[0] as Record<string, unknown>).unexpected = 'extra'

  const result = validateBackupDocument(backup)

  assert.equal('unexpected' in result.schedules[0], false)
})

test('preserves historical snapshot through schema 4 validation and JSON round-trip', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 4
  const snapshot = backup.versions[0].content.templateSnapshot!
  snapshot.blocks[0].title = 'Título histórico'
  const result = validateBackupDocument(JSON.parse(JSON.stringify(backup)))
  const content = result.versions[0].content
  assert.equal(content.mode, 'visual')
  if (content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  assert.deepEqual(content.templateSnapshot, snapshot)
  snapshot.blocks[0].title = 'Alteração posterior'
  assert.equal(content.templateSnapshot?.blocks[0].title, 'Título histórico')
})

test('rejects schema 4 missing snapshot, mismatched ID and invalid formatting', () => {
  const missing = makeBackup()
  ;(missing as { schemaVersion: number }).schemaVersion = 4
  delete (missing.versions[0].content as { templateSnapshot?: unknown }).templateSnapshot
  expectValidationError(missing, 'INVALID_FIELD')
  const mismatched = makeBackup()
  ;(mismatched as { schemaVersion: number }).schemaVersion = 4
  mismatched.versions[0].content.templateSnapshot!.id = 'sunday'
  expectValidationError(mismatched, 'INVALID_FIELD')
  const malformed = makeBackup()
  ;(malformed as { schemaVersion: number }).schemaVersion = 4
  malformed.versions[0].content.templateSnapshot!.blocks[0].formatting = { marker: 7 } as never
  expectValidationError(malformed, 'INVALID_FIELD')
})

test('preserves unresolved legacy custom references without substituting the latest model', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 2
  const legacy = backup.versions[0]
  legacy.content.templateId = 'custom-1'
  legacy.sourceTemplateId = 'custom-1'
  delete (legacy.content as { templateSnapshot?: unknown }).templateSnapshot
  const result = validateBackupDocument(backup)
  const content = result.versions[0].content
  assert.equal(content.mode, 'visual')
  if (content.mode !== 'visual') throw new Error('Conteúdo visual esperado')
  assert.equal(content.templateSnapshot, null)
  assert.deepEqual(content.values, legacy.content.values)
  assert.deepEqual(validateBackupDocument(result), result)
})

test('normalizes schema 3 fragments and preserves schema 4 literal blocks on round-trip', () => {
  const legacy = makeBackup()
  ;(legacy as { schemaVersion: number }).schemaVersion = 3
  delete (legacy.versions[0].content as { freeTextBlocks?: unknown }).freeTextBlocks
  const result = validateBackupDocument(legacy)
  assert.equal(result.schemaVersion, 5)
  assert.deepEqual(result.versions[0].content.mode === 'visual' && result.versions[0].content.freeTextBlocks, [])
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 4
  backup.versions[0].content.freeTextBlocks = ['  nota\r\n★  ', '', '  ']
  const checked = validateBackupDocument(JSON.parse(JSON.stringify(backup)))
  assert.deepEqual(checked.versions[0].content.mode === 'visual' && checked.versions[0].content.freeTextBlocks, backup.versions[0].content.freeTextBlocks)
  assert.deepEqual(validateBackupDocument(checked), checked)
})
test('rejects missing or non-string fragment arrays in schema 4 and missing snapshots in schema 3', () => {
  const missing = makeBackup(); (missing as { schemaVersion: number }).schemaVersion = 4; delete (missing.versions[0].content as { freeTextBlocks?: unknown }).freeTextBlocks
  expectValidationError(missing, 'INVALID_FIELD')
  const bad = makeBackup(); (bad as { schemaVersion: number }).schemaVersion = 4; bad.versions[0].content.freeTextBlocks = [7] as never
  expectValidationError(bad, 'INVALID_FIELD')
  const legacy = makeBackup(); (legacy as { schemaVersion: number }).schemaVersion = 3
  delete (legacy.versions[0].content as { templateSnapshot?: unknown }).templateSnapshot
  expectValidationError(legacy, 'INVALID_FIELD')
})

test('preserva regras novas e históricas no mesmo schema 4 sem migração', () => {
  const backup = makeBackup()
  ;(backup as { schemaVersion: number }).schemaVersion = 4
  const version = backup.versions[0]
  const values = { 'opening-hymn-sabbath-school': { name: 'A', number: '1' }, 'musical-message-1': { song: 'B', responsible: 'C', link: 'https://example.com/a' } }
  const legacy = legacyOfficialSnapshot('saturday')!
  const current = captureTemplateSnapshot(officialTemplates.saturday)
  const versions = [legacy, current].map((snapshot, i) => ({ ...version, id: `version-${i}`, content: { ...version.content, values, templateSnapshot: snapshot } }))
  const result = validateBackupDocument(JSON.parse(JSON.stringify({ ...backup, versions })))
  assert.equal(result.schemaVersion, 5)
  for (const [index, stored] of result.versions.entries()) {
    if (stored.content.mode !== 'visual' || !stored.content.templateSnapshot) throw new Error('Snapshot esperado')
    assert.deepEqual(stored.content.templateSnapshot, versions[index].content.templateSnapshot)
    assert.deepEqual(stored.content.values, values)
    const output = formatWhatsAppSchedule({ template: stored.content.templateSnapshot, date: stored.date, values })
    assert.ok(output.includes(index === 0 ? 'A  - 1' : 'A - 1'))
    assert.ok(output.includes(index === 0 ? '\n\nLink: https://example.com/a' : '\n\nhttps://example.com/a'))
  }
})

function makeDraft(overrides: Partial<EditableDraftRecord> = {}): EditableDraftRecord {
  return {
    id: 'sessao-antiga:saturday', templateId: 'saturday', date: '2026-11-21',
    contents: {
      visual: { mode: 'visual', templateId: 'saturday', values: { campo: { value: 'Ação' } }, removedBlockIds: ['pre-moments-2'], freeTextBlocks: ['  nota\r\n🎵  ', ''], templateSnapshot: captureTemplateSnapshot(officialTemplates.saturday) },
      freeText: { mode: 'free-text', text: '  Original\r\nOração  ' },
    },
    activeMode: 'free-text', createdAt: '2026-11-17T00:00:00.000Z', updatedAt: '2026-11-18T00:00:00.000Z',
    ...overrides,
  }
}

test('schema 5 preserva as quatro coleções, conteúdo e revisões de rascunhos', () => {
  const backup = makeBackup(); const draft = makeDraft(); backup.drafts.push(draft)
  const result = validateBackupDocument(JSON.parse(JSON.stringify(backup)))
  assert.equal(result.schemaVersion, 5)
  assert.deepEqual(result.drafts, [draft])
  assert.deepEqual(validateBackupDocument(result), result)
  assert.equal(result.schedules.length, 1)
  assert.equal(result.versions.length, 1)
  assert.equal(result.customTemplates.length, 1)
  const isolated = validateBackupDocument(backup)
  ;(draft.contents.visual!.values.campo as { value: string }).value = 'Alterado'
  assert.deepEqual(isolated.drafts[0].contents.visual?.values.campo, { value: 'Ação' })
})

test('schemas 1 a 4 sem rascunhos normalizam para schema 5 com coleção vazia', () => {
  for (const schemaVersion of [1, 2, 3, 4]) {
    const { drafts: _drafts, ...backup } = makeBackup()
    assert.deepEqual(_drafts, [])
    const versions = backup.versions.map(version => schemaVersion === 1 ? { ...version, status: 'draft', finalizedAt: null } : version)
    const result = validateBackupDocument({ ...backup, schemaVersion, versions })
    assert.equal(result.schemaVersion, 5)
    assert.deepEqual(result.drafts, [])
    assert.deepEqual(validateBackupDocument(result), result)
  }
})

test('schema 5 exige coleção de rascunhos e rejeita coleção inválida', () => {
  const backup = makeBackup()
  delete (backup as { drafts?: unknown }).drafts
  expectValidationError(backup, 'INVALID_FIELD')
  expectValidationError({ ...backup, drafts: {} }, 'INVALID_FIELD')
  expectValidationError({ ...backup, drafts: null }, 'INVALID_FIELD')
})

test('schema legado com rascunhos não vazios é rejeitado sem descarte silencioso', () => {
  expectValidationError({ ...makeBackup(), schemaVersion: 4, drafts: [makeDraft()] }, 'INVALID_STATE')
})

test('rejeita IDs duplicados de rascunhos', () => {
  const draft = makeDraft()
  expectValidationError({ ...makeBackup(), drafts: [draft, { ...draft }] }, 'DUPLICATE_ID')
})

test('rejeita ID vazio, datas impossíveis e revisão regressiva de rascunho', () => {
  for (const draft of [makeDraft({ id: ' ' }), makeDraft({ date: '2026-02-30' }), makeDraft({ updatedAt: '2026-11-16T00:00:00.000Z' })]) {
    expectValidationError({ ...makeBackup(), drafts: [draft] }, draft.id === ' ' ? 'INVALID_FIELD' : draft.date === '2026-02-30' ? 'INVALID_DATE' : 'INVALID_STATE')
  }
  expectValidationError({ ...makeBackup(), drafts: [makeDraft({ updatedAt: '2026-11-18T00:00:00' })] }, 'INVALID_DATE')
})

test('preserva rascunhos incompletos sem data ou modelo e texto livre literal', () => {
  const draft = makeDraft({ templateId: null, date: '', activeMode: 'visual', contents: { visual: null, freeText: { mode: 'free-text', text: '  \r\n  ' } } })
  const empty = makeDraft({ id: 'vazio', templateId: null, date: '', activeMode: 'free-text', contents: { visual: null, freeText: null } })
  assert.deepEqual(validateBackupDocument({ ...makeBackup(), drafts: [draft, empty] }).drafts, [draft, empty])
})

test('rejeita modos inválidos, slots ausentes ou trocados', () => {
  const draft = makeDraft()
  expectValidationError({ ...makeBackup(), drafts: [{ ...draft, activeMode: 'unknown' }] }, 'INVALID_FIELD')
  expectValidationError({ ...makeBackup(), drafts: [{ ...draft, contents: { visual: draft.contents.visual } }] }, 'INVALID_FIELD')
  expectValidationError({ ...makeBackup(), drafts: [{ ...draft, contents: { visual: draft.contents.freeText, freeText: draft.contents.visual } }] }, 'INVALID_FIELD')
})

test('rejeita inconsistência de modelo, identificador reservado e snapshot de rascunho inválido', () => {
  const draft = makeDraft()
  expectValidationError({ ...makeBackup(), drafts: [{ ...draft, templateId: 'sunday' }] }, 'INVALID_STATE')
  expectValidationError({ ...makeBackup(), drafts: [{ ...draft, templateId: 'free-text' }] }, 'INVALID_FIELD')
  const invalid = makeDraft(); invalid.contents.visual!.templateSnapshot!.id = 'sunday'
  expectValidationError({ ...makeBackup(), drafts: [invalid] }, 'INVALID_FIELD')
  const missing = makeDraft(); delete missing.contents.visual!.templateSnapshot
  expectValidationError({ ...makeBackup(), drafts: [missing] }, 'INVALID_FIELD')
  const fragments = makeDraft(); fragments.contents.visual!.freeTextBlocks = [9] as never
  expectValidationError({ ...makeBackup(), drafts: [fragments] }, 'INVALID_FIELD')
})

test('preserva snapshot personalizado independente de catálogo atual e legado não resolvido', () => {
  const snapshot = { ...captureTemplateSnapshot(officialTemplates.saturday), id: 'custom-historico' }
  const visual = { ...makeDraft().contents.visual!, templateId: snapshot.id, templateSnapshot: snapshot }
  const draft = makeDraft({ templateId: snapshot.id, contents: { visual, freeText: null } })
  const legacy = makeDraft({ id: 'legado', templateId: snapshot.id, contents: { visual: { ...visual, templateSnapshot: null }, freeText: { mode: 'free-text', text: 'preservado' } } })
  const result = validateBackupDocument({ ...makeBackup(), customTemplates: [], drafts: [draft, legacy] })
  assert.deepEqual(result.drafts, [draft, legacy])
  assert.deepEqual(validateBackupDocument(result), result)
})

test('rejeita identificadores protegidos de modelos personalizados inclusive em schemas legados', () => {
  for (const id of ['saturday', 'sunday', 'free-text', '__proto__', 'constructor', 'prototype']) {
    for (const schemaVersion of [4, 5]) {
      const backup = makeBackup(); backup.customTemplates[0].id = id
      expectValidationError({ ...backup, schemaVersion }, 'INVALID_FIELD')
    }
  }
})

test('valida definição moderna de modelo personalizado e rejeita metadados ou campos incompatíveis', () => {
  const backup = makeBackup(); const original = backup.customTemplates[0]
  const definition = { id: original.id, name: original.name, description: original.description, blocks: [{ id: 'campo', title: 'Campo', kind: 'text', required: true, fields: [{ id: 'value', label: 'Conteúdo', required: false }] }] }
  const model = { ...original, definition }
  assert.deepEqual(validateBackupDocument({ ...backup, customTemplates: [model] }).customTemplates, [model])
  for (const bad of [{ ...definition, name: 'Divergente' }, { ...definition, blocks: [] }, { ...definition, blocks: [{ ...definition.blocks[0], fields: [{ id: 'invalid', label: 'Inválido', required: false }] }] }]) {
    expectValidationError({ ...backup, customTemplates: [{ ...model, definition: bad }] }, 'INVALID_FIELD')
  }
})

test('preserva definição legada incompleta sem inventar metadados e rejeita estruturas desconhecidas', () => {
  const backup = makeBackup()
  const result = validateBackupDocument(backup)
  assert.deepEqual(result.customTemplates[0].definition, { blocks: [] })
  assert.deepEqual(validateBackupDocument(result), result)
  expectValidationError({ ...backup, customTemplates: [{ ...backup.customTemplates[0], definition: { arbitrary: true } }] }, 'INVALID_FIELD')
})

test('rejeita documento inteiro quando último rascunho é inválido e não transporta identidade de sessão', () => {
  const draft = makeDraft()
  const result = validateBackupDocument({ ...makeBackup(), drafts: [{ ...draft, scheduleId: 'origem', historical: true, sessionId: 'temporaria' }] })
  assert.deepEqual(result.drafts, [draft])
  expectValidationError({ ...makeBackup(), drafts: [draft, makeDraft({ id: 'ultimo', date: 'inválida' })] }, 'INVALID_DATE')
})
