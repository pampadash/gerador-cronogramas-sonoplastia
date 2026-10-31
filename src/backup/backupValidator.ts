import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  BACKUP_SCHEMA_VERSION,
  BackupValidationError,
  type BackupDocument,
  type CustomTemplateRecord,
  type ScheduleContent,
  type ScheduleRecord,
  type ScheduleVersionRecord,
} from './backupSchema.ts'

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

function requireInteger(
  value: unknown,
  expected: number,
  path: string,
): void {
  if (value !== expected) {
    fail(
      'UNSUPPORTED_VERSION',
      path,
      `Versão não suportada. Esperada: ${expected}.`,
    )
  }
}

function isLeapYear(year: number): boolean {
  return year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
}

function daysInMonth(year: number, month: number): number {
  const days = [
    31,
    isLeapYear(year) ? 29 : 28,
    31,
    30,
    31,
    30,
    31,
    31,
    30,
    31,
    30,
    31,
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

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])

  validateDateParts(year, month, day, path)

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

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const hour = Number(match[4])
  const minute = Number(match[5])
  const second = Number(match[6])

  validateDateParts(year, month, day, path)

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

function validateContent(value: unknown, path: string): ScheduleContent {
  const record = requireRecord(value, path)

  if (record.mode === 'visual') {
    return {
      mode: 'visual',
      templateId: requireString(record.templateId, `${path}.templateId`),
      values: requireStringRecord(record.values, `${path}.values`),
      removedBlockIds: requireStringArray(
        record.removedBlockIds,
        `${path}.removedBlockIds`,
      ),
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
): ScheduleVersionRecord {
  const path = `versions[${index}]`
  const record = requireRecord(value, path)

  const id = requireId(record.id, `${path}.id`)
  const scheduleId = requireId(record.scheduleId, `${path}.scheduleId`)
  const date = requireCalendarDate(record.date, `${path}.date`)

  if (record.status !== 'draft' && record.status !== 'finalized') {
    fail(
      'INVALID_STATE',
      `${path}.status`,
      'O estado deve ser draft ou finalized.',
    )
  }

  const status = record.status
  const content = validateContent(record.content, `${path}.content`)

  const sourceTemplateId =
    record.sourceTemplateId === null
      ? null
      : requireString(record.sourceTemplateId, `${path}.sourceTemplateId`)

  const createdAt = requireTimestamp(record.createdAt, `${path}.createdAt`)
  const finalizedAt = requireNullableTimestamp(
    record.finalizedAt,
    `${path}.finalizedAt`,
  )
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

  if (status === 'draft' && finalizedAt !== null) {
    fail(
      'INVALID_STATE',
      path,
      'Uma versão draft não pode ter finalizedAt preenchido.',
    )
  }

  if (status === 'finalized' && finalizedAt === null) {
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

  return {
    id,
    scheduleId,
    date,
    status,
    content,
    sourceTemplateId,
    createdAt,
    finalizedAt,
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

  return { id, name, description, definition, createdAt, updatedAt }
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

  requireInteger(
    document.formatVersion,
    BACKUP_FORMAT_VERSION,
    '$.formatVersion',
  )
  requireInteger(
    document.schemaVersion,
    BACKUP_SCHEMA_VERSION,
    '$.schemaVersion',
  )

  const exportedAt = requireTimestamp(document.exportedAt, '$.exportedAt')

  const schedules = requireArray(document.schedules, '$.schedules').map(
    validateSchedule,
  )
  const versions = requireArray(document.versions, '$.versions').map(
    validateVersion,
  )
  const customTemplates = requireArray(
    document.customTemplates,
    '$.customTemplates',
  ).map(validateCustomTemplate)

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
  }
}
