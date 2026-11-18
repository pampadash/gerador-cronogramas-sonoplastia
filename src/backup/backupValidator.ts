import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  BACKUP_SCHEMA_VERSION,
  BackupValidationError,
  type BackupDocument,
  type CustomTemplateRecord,
  type EditableDraftRecord,
  type ScheduleContent,
  type ScheduleRecord,
  type ScheduleVersionRecord,
} from './backupSchema.ts'
import { captureTemplateSnapshot, normalizeVisualSnapshot } from '../templates/templateSnapshot.ts'
import { isCustomTemplateId, readCustomTemplateDefinition } from '../templates/customTemplates.ts'

type UnknownRecord = Record<string, unknown>

function fail(
  code: ConstructorParameters<typeof BackupValidationError>[0],
  path: string,
  message: string,
): never {
  throw new BackupValidationError(code, path, message)
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function requireRecord(value: unknown, path: string): UnknownRecord {
  if (!isRecord(value)) {
    fail('INVALID_FIELD', path, 'Esperado um objeto JSON.')
  }
  return value
}

function requireString(
  value: unknown,
  path: string,
  options: { allowEmpty?: boolean } = {},
): string {
  if (
    typeof value !== 'string' ||
    (!options.allowEmpty && value.trim().length === 0)
  ) {
    fail('INVALID_FIELD', path, 'Esperada uma string válida.')
  }
  return value
}

function requireStringArray(value: unknown, path: string): string[] {
  if (!Array.isArray(value)) {
    fail('INVALID_FIELD', path, 'Esperado um array de textos.')
  }
  return value.map((item, index) =>
    requireString(item, `${path}[${index}]`),
  )
}

function requireStringRecord(value: unknown, path: string): UnknownRecord {
  const record = requireRecord(value, path)
  for (const key of Object.keys(record)) {
    if (key.trim().length === 0) {
      fail('INVALID_FIELD', `${path}.${key}`, 'Chave vazia.')
    }
  }
  return record
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
}

function daysInMonth(year: number, month: number): number {
  const days = [
    31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30,
    31, 31, 30, 31, 30, 31,
  ]
  return days[month - 1] ?? 0
}

function validateDateParts(
  year: number,
  month: number,
  day: number,
  path: string,
): void {
  if (
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > daysInMonth(year, month)
  ) {
    fail('INVALID_DATE', path, 'A data não existe no calendário.')
  }
}

function requireCalendarDate(value: unknown, path: string): string {
  const date = requireString(value, path)
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)

  if (!match) {
    fail('INVALID_DATE', path, 'Use a data no formato AAAA-MM-DD.')
  }

  validateDateParts(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    path,
  )
  return date
}

function requireTimestamp(value: unknown, path: string): string {
  const timestamp = requireString(value, path)
  const match =
    /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|([+-])(\d{2}):(\d{2}))$/.exec(
      timestamp,
    )

  if (!match) {
    fail(
      'INVALID_DATE',
      path,
      'Esperado um timestamp ISO 8601 com fuso horário.',
    )
  }

  validateDateParts(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    path,
  )

  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = Number(match[6])

  if (hour > 23 || minute > 59 || second > 59) {
    fail(
      'INVALID_DATE',
      path,
      'O horário contém componentes fora dos limites válidos.',
    )
  }

  if (match[8] !== 'Z') {
    const offsetHour = Number(match[10])
    const offsetMinute = Number(match[11])

    if (offsetHour > 23 || offsetMinute > 59) {
      fail(
        'INVALID_DATE',
        path,
        'O deslocamento de fuso horário é inválido.',
      )
    }
  }

  if (!Number.isFinite(Date.parse(timestamp))) {
    fail('INVALID_DATE', path, 'O timestamp não representa uma data válida.')
  }

  return timestamp
}

function requireNullableTimestamp(
  value: unknown,
  path: string,
): string | null {
  return value === null ? null : requireTimestamp(value, path)
}

function requireId(value: unknown, path: string): string {
  return requireString(value, path)
}

function requireUniqueIds(
  records: Array<{ id: string }>,
  collectionPath: string,
): void {
  const seen = new Set<string>()

  records.forEach((record, index) => {
    if (seen.has(record.id)) {
      fail(
        'DUPLICATE_ID',
        `${collectionPath}[${index}].id`,
        `ID duplicado: ${record.id}.`,
      )
    }
    seen.add(record.id)
  })
}

function validateSchedule(value: unknown, index: number): ScheduleRecord {
  const path = `schedules[${index}]`
  const record = requireRecord(value, path)

  const id = requireId(record.id, `${path}.id`)
  const name = requireString(record.name, `${path}.name`)
  const createdAt = requireTimestamp(record.createdAt, `${path}.createdAt`)
  const updatedAt = requireTimestamp(record.updatedAt, `${path}.updatedAt`)
  const deletedAt = requireNullableTimestamp(
    record.deletedAt,
    `${path}.deletedAt`,
  )

  if (Date.parse(updatedAt) < Date.parse(createdAt)) {
    fail('INVALID_STATE', path, 'updatedAt não pode anteceder createdAt.')
  }

  if (deletedAt !== null && Date.parse(deletedAt) < Date.parse(createdAt)) {
    fail(
      'INVALID_STATE',
      `${path}.deletedAt`,
      'deletedAt não pode anteceder createdAt.',
    )
  }

  return { id, name, createdAt, updatedAt, deletedAt }
}

function validateContent(value: unknown, path: string, schemaVersion: number): ScheduleContent {
  const record = requireRecord(value, path)

  if (record.mode === 'visual') {
    const templateId = requireString(record.templateId, `${path}.templateId`)
    const content: Extract<ScheduleContent, { mode: 'visual' }> = {
      mode: 'visual',
      templateId,
      values: structuredClone(requireStringRecord(record.values, `${path}.values`)),
      removedBlockIds: requireStringArray(record.removedBlockIds, `${path}.removedBlockIds`),
    }
    if (schemaVersion >= 3 && record.templateSnapshot === undefined) {
      fail('INVALID_FIELD', `${path}.templateSnapshot`, 'Snapshot obrigatório a partir do schema 3.')
    }
    if (schemaVersion >= 4 && record.freeTextBlocks === undefined) {
      fail('INVALID_FIELD', `${path}.freeTextBlocks`, 'Blocos de texto livre obrigatórios a partir do schema 4.')
    }
    if (record.freeTextBlocks !== undefined) {
      if (!Array.isArray(record.freeTextBlocks)) fail('INVALID_FIELD', `${path}.freeTextBlocks`, 'Esperado um array de textos.')
      content.freeTextBlocks = Array.from(record.freeTextBlocks, (item, index) => requireString(item, `${path}.freeTextBlocks[${index}]`, { allowEmpty: true }))
    }
    try {
      if (record.templateSnapshot !== undefined) {
        content.templateSnapshot = record.templateSnapshot === null
          ? null
          : captureTemplateSnapshot(record.templateSnapshot, templateId)
      }
      return normalizeVisualSnapshot(content, true)
    } catch (error) {
      return fail('INVALID_FIELD', `${path}.templateSnapshot`, error instanceof Error ? error.message : 'Snapshot inválido.')
    }
  }

  if (record.mode === 'free-text') {
    return {
      mode: 'free-text',
      text: requireString(record.text, `${path}.text`, {
        allowEmpty: true,
      }),
    }
  }

  return fail(
    'INVALID_FIELD',
    `${path}.mode`,
    'Modo de conteúdo desconhecido.',
  )
}

function validateVersion(
  value: unknown,
  index: number,
  schemaVersion: number,
): ScheduleVersionRecord {
  const path = `versions[${index}]`
  const record = requireRecord(value, path)

  const id = requireId(record.id, `${path}.id`)
  const scheduleId = requireId(record.scheduleId, `${path}.scheduleId`)
  const date = requireCalendarDate(record.date, `${path}.date`)
  const content = validateContent(record.content, `${path}.content`, schemaVersion)

  const sourceTemplateId =
    record.sourceTemplateId === null
      ? null
      : requireString(record.sourceTemplateId, `${path}.sourceTemplateId`)

  const createdAt = requireTimestamp(record.createdAt, `${path}.createdAt`)
  const deletedAt =
    record.deletedAt === undefined
      ? null
      : requireNullableTimestamp(record.deletedAt, `${path}.deletedAt`)

  if (
    deletedAt !== null &&
    Date.parse(deletedAt) < Date.parse(createdAt)
  ) {
    fail(
      'INVALID_STATE',
      `${path}.deletedAt`,
      'deletedAt não pode anteceder createdAt.',
    )
  }

  // Schema 1: validar os campos legados antes de descartá-los.
  if (schemaVersion === 1) {
    if (record.status !== 'draft' && record.status !== 'finalized') {
      fail(
        'INVALID_STATE',
        `${path}.status`,
        'O estado legado deve ser draft ou finalized.',
      )
    }

    const finalizedAt = requireNullableTimestamp(
      record.finalizedAt,
      `${path}.finalizedAt`,
    )

    if (record.status === 'draft' && finalizedAt !== null) {
      fail(
        'INVALID_STATE',
        path,
        'Uma versão draft não pode ter finalizedAt preenchido.',
      )
    }

    if (record.status === 'finalized' && finalizedAt === null) {
      fail(
        'INVALID_STATE',
        path,
        'Uma versão finalized precisa de finalizedAt.',
      )
    }

    if (
      finalizedAt !== null &&
      Date.parse(finalizedAt) < Date.parse(createdAt)
    ) {
      fail(
        'INVALID_STATE',
        `${path}.finalizedAt`,
        'finalizedAt não pode anteceder createdAt.',
      )
    }
  }

  return {
    id,
    scheduleId,
    date,
    content,
    sourceTemplateId,
    createdAt,
    deletedAt,
  }
}

function validateCustomTemplate(
  value: unknown,
  index: number,
): CustomTemplateRecord {
  const path = `customTemplates[${index}]`
  const record = requireRecord(value, path)

  const id = requireId(record.id, `${path}.id`)
  const name = requireString(record.name, `${path}.name`)
  const description = requireString(
    record.description,
    `${path}.description`,
    { allowEmpty: true },
  )
  const definition = requireRecord(record.definition, `${path}.definition`)
  const createdAt = requireTimestamp(record.createdAt, `${path}.createdAt`)
  const updatedAt = requireTimestamp(record.updatedAt, `${path}.updatedAt`)

  if (Date.parse(updatedAt) < Date.parse(createdAt)) {
    fail('INVALID_STATE', path, 'updatedAt não pode anteceder createdAt.')
  }

  if (!isCustomTemplateId(id)) {
    fail('INVALID_FIELD', `${path}.id`, 'Identificador reservado ou inválido para modelo personalizado.')
  }
  const candidate = { id, name, description, definition, createdAt, updatedAt }
  // Registros anteriores à gestão de modelos podem conter apenas a estrutura de blocos.
  // Preserve-os como dados legados não utilizáveis, sem inventar metadados ou ativá-los.
  const legacy = !('id' in definition) && !('name' in definition) && !('description' in definition) && Array.isArray(definition.blocks)
  if (legacy) return { ...candidate, definition: structuredClone(definition) }
  try {
    return { ...candidate, definition: readCustomTemplateDefinition(candidate) as unknown as Record<string, unknown> }
  } catch (error) {
    return fail('INVALID_FIELD', `${path}.definition`, error instanceof Error ? error.message : 'Definição de modelo inválida.')
  }
}

/** Rascunhos são trabalhos em andamento: data vazia e ausência de modelo são permitidas. */
function validateEditableDraft(value: unknown, index: number): EditableDraftRecord {
  const path = `drafts[${index}]`
  const record = requireRecord(value, path)
  const id = requireId(record.id, `${path}.id`)
  const templateId = record.templateId === null ? null : requireId(record.templateId, `${path}.templateId`)
  if (templateId !== null && templateId !== 'saturday' && templateId !== 'sunday' && !isCustomTemplateId(templateId)) {
    fail('INVALID_FIELD', `${path}.templateId`, 'Identificador de modelo inválido.')
  }
  const date = record.date === '' ? '' : requireCalendarDate(record.date, `${path}.date`)
  const createdAt = requireTimestamp(record.createdAt, `${path}.createdAt`)
  const updatedAt = requireTimestamp(record.updatedAt, `${path}.updatedAt`)
  if (Date.parse(updatedAt) < Date.parse(createdAt)) {
    fail('INVALID_STATE', path, 'updatedAt não pode anteceder createdAt.')
  }
  const activeMode = record.activeMode
  if (activeMode !== 'visual' && activeMode !== 'free-text') {
    fail('INVALID_FIELD', `${path}.activeMode`, 'Modo de edição desconhecido.')
  }
  const contents = requireRecord(record.contents, `${path}.contents`)
  const visualContent = contents.visual === null ? null : validateContent(contents.visual, `${path}.contents.visual`, 5)
  const freeTextContent = contents.freeText === null ? null : validateContent(contents.freeText, `${path}.contents.freeText`, 5)
  if (visualContent !== null && visualContent.mode !== 'visual') {
    fail('INVALID_FIELD', `${path}.contents.visual`, 'Esperado conteúdo visual ou null.')
  }
  if (freeTextContent !== null && freeTextContent.mode !== 'free-text') {
    fail('INVALID_FIELD', `${path}.contents.freeText`, 'Esperado texto livre ou null.')
  }
  // A seleção explícita do discriminante também estreita os tipos sem strictNullChecks.
  const visual = visualContent?.mode === 'visual' ? visualContent : null
  const freeText = freeTextContent?.mode === 'free-text' ? freeTextContent : null
  if ((visual === null && templateId !== null) || (visual !== null && visual.templateId !== templateId)) {
    fail('INVALID_STATE', `${path}.templateId`, 'Modelo não corresponde ao conteúdo visual do rascunho.')
  }
  return { id, templateId, date, contents: { visual, freeText }, activeMode, createdAt, updatedAt }
}

function requireArray(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    fail('INVALID_FIELD', path, 'Esperado um array.')
  }
  return value
}

export function validateBackupDocument(value: unknown): BackupDocument {
  const document = requireRecord(value, '$')

  if (document.format !== BACKUP_FORMAT) {
    fail('INVALID_DOCUMENT', '$.format', 'Formato de backup desconhecido.')
  }

  if (document.formatVersion !== BACKUP_FORMAT_VERSION) {
    fail(
      'UNSUPPORTED_VERSION',
      '$.formatVersion',
      `Versão não suportada. Esperada: ${BACKUP_FORMAT_VERSION}.`,
    )
  }

  const schemaVersion = document.schemaVersion

  if (schemaVersion !== 1 && schemaVersion !== 2 && schemaVersion !== 3 && schemaVersion !== 4 && schemaVersion !== BACKUP_SCHEMA_VERSION) {
    fail(
      'UNSUPPORTED_VERSION',
      '$.schemaVersion',
      `Versão não suportada. Versões aceitas: 1, 2, 3, 4 e ${BACKUP_SCHEMA_VERSION}.`,
    )
  }

  const exportedAt = requireTimestamp(document.exportedAt, '$.exportedAt')

  const schedules = requireArray(document.schedules, '$.schedules').map(
    validateSchedule,
  )

  const versions = requireArray(document.versions, '$.versions').map(
    (version, index) => validateVersion(version, index, schemaVersion),
  )

  const customTemplates = requireArray(
    document.customTemplates,
    '$.customTemplates',
  ).map(validateCustomTemplate)

  // A coleção é obrigatória na v5; versões anteriores nunca representaram rascunhos.
  // Rejeite uma coleção não vazia em formato legado, em vez de descartá-la silenciosamente.
  if (schemaVersion < 5 && document.drafts !== undefined && requireArray(document.drafts, '$.drafts').length !== 0) {
    fail('INVALID_STATE', '$.drafts', 'Rascunhos exigem o schema 5.')
  }
  const drafts = schemaVersion === 5
    ? requireArray(document.drafts, '$.drafts').map(validateEditableDraft)
    : []

  requireUniqueIds(drafts, 'drafts')
  requireUniqueIds(schedules, 'schedules')
  requireUniqueIds(versions, 'versions')
  requireUniqueIds(customTemplates, 'customTemplates')

  const scheduleIds = new Set(schedules.map((schedule) => schedule.id))

  versions.forEach((version, index) => {
    if (!scheduleIds.has(version.scheduleId)) {
      fail(
        'MISSING_REFERENCE',
        `versions[${index}].scheduleId`,
        'A versão referencia um cronograma inexistente no backup.',
      )
    }
  })

  return {
    format: BACKUP_FORMAT,
    formatVersion: BACKUP_FORMAT_VERSION,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt,
    schedules,
    versions,
    customTemplates,
    drafts,
  }
}
