import type { TemplateDefinition } from '../templates/templateDefinition.ts'

export const BACKUP_FORMAT = 'gerador-cronogramas-sonoplastia' as const
export const BACKUP_FORMAT_VERSION = 1 as const
export const BACKUP_SCHEMA_VERSION = 5 as const

export type ScheduleContent =
  | {
      mode: 'visual'
      templateId: string
      values: Record<string, unknown>
      removedBlockIds: string[]
      /** Fragmentos literais independentes, acrescentados depois da estrutura visual. */
      freeTextBlocks?: string[]
      /** Ausente apenas em entradas legadas; null indica definição histórica não resolvida. */
      templateSnapshot?: TemplateDefinition | null
    }
  | {
      mode: 'free-text'
      text: string
    }

export interface ScheduleRecord {
  id: string
  name: string
  createdAt: string
  updatedAt: string
  deletedAt: string | null
}

export interface ScheduleVersionRecord {
  id: string
  scheduleId: string
  date: string
  content: ScheduleContent
  sourceTemplateId: string | null
  createdAt: string
  deletedAt: string | null
}

export interface CustomTemplateRecord {
  id: string
  name: string
  description: string
  definition: Record<string, unknown>
  createdAt: string
  updatedAt: string
}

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

export interface BackupDocument {
  format: typeof BACKUP_FORMAT
  formatVersion: typeof BACKUP_FORMAT_VERSION
  schemaVersion: typeof BACKUP_SCHEMA_VERSION
  exportedAt: string
  schedules: ScheduleRecord[]
  versions: ScheduleVersionRecord[]
  customTemplates: CustomTemplateRecord[]
  drafts: EditableDraftRecord[]
}

export type BackupValidationErrorCode =
  | 'INVALID_DOCUMENT'
  | 'UNSUPPORTED_VERSION'
  | 'INVALID_FIELD'
  | 'DUPLICATE_ID'
  | 'MISSING_REFERENCE'
  | 'INVALID_DATE'
  | 'INVALID_STATE'

export class BackupValidationError extends Error {
  readonly code: BackupValidationErrorCode
  readonly path: string

  constructor(
    code: BackupValidationErrorCode,
    path: string,
    message: string,
  ) {
    super(message)
    this.name = 'BackupValidationError'
    this.code = code
    this.path = path
  }
}
