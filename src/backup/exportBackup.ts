import {
  BACKUP_FORMAT,
  BACKUP_FORMAT_VERSION,
  BACKUP_SCHEMA_VERSION,
  type BackupDocument,
  type ScheduleRecord,
  type ScheduleVersionRecord,
  type CustomTemplateRecord,
  type EditableDraftRecord,
} from './backupSchema.ts'
import { validateBackupDocument } from './backupValidator.ts'
import { openAppDatabase } from '../storage/database.ts'

/**
 * 05.03: le todas as colecoes numa unica transacao readonly do IndexedDB.
 * Nao depende de estado de sessao e nao modifica os registros do usuario.
 * Valida integralmente antes de disponibilizar os dados para download.
 */
export async function createBackupDocument(): Promise<BackupDocument> {
  const database = await openAppDatabase()
  return new Promise<BackupDocument>((resolve, reject) => {
    try {
      const transaction = database.transaction(
        ['schedules', 'versions', 'customTemplates', 'drafts'],
        'readonly',
      )
      // Todas as requisicoes sao criadas antes de qualquer await, na mesma transacao.
      const schedules = transaction.objectStore('schedules').getAll()
      const versions = transaction.objectStore('versions').getAll()
      const customTemplates = transaction.objectStore('customTemplates').getAll()
      const drafts = transaction.objectStore('drafts').getAll()

      transaction.onabort = () => {
        reject(transaction.error ?? new Error('A leitura dos dados foi interrompida. Nenhum backup foi gerado.'))
      }
      transaction.oncomplete = () => {
        try {
          const document: BackupDocument = {
            format: BACKUP_FORMAT,
            formatVersion: BACKUP_FORMAT_VERSION,
            schemaVersion: BACKUP_SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            schedules: schedules.result as ScheduleRecord[],
            versions: versions.result as ScheduleVersionRecord[],
            customTemplates: customTemplates.result as CustomTemplateRecord[],
            drafts: drafts.result as EditableDraftRecord[],
          }
          resolve(validateBackupDocument(document))
        } catch (error) {
          reject(error)
        }
      }
    } catch (error) {
      reject(error)
    }
  })
}