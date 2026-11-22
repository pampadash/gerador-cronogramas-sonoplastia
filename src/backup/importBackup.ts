import { BACKUP_COLLECTIONS, type BackupAnalysis, type BackupCollection } from './analyzeBackup.ts'
import type { BackupDocument } from './backupSchema.ts'
import { validateBackupDocument } from './backupValidator.ts'
import { backupConflictKey, prepareBackupResolution, type BackupConflictChoices } from './resolveBackupConflicts.ts'
import { openAppDatabase } from '../storage/database.ts'

// Limite para JSON simples em memória; envelopes criptografados permanecem fora da 05.06.
export const MAX_BACKUP_JSON_BYTES = 16 * 1024 * 1024
export type BackupImportErrorCode = 'FILE_TOO_LARGE' | 'NOT_CONFIRMED' | 'UNRESOLVED' | 'STALE' | 'LIMIT' | 'INVALID' | 'TRANSACTION_FAILED'

export class BackupImportError extends Error {
  readonly code: BackupImportErrorCode
  constructor(code: BackupImportErrorCode, message: string) {
    super(message)
    this.name = 'BackupImportError'
    this.code = code
  }
}

export interface BackupImportResult {
  added: number
  replaced: number
  keptLocal: number
  identical: number
}

type Collections = Pick<BackupDocument, BackupCollection>

function normalizedString(value: unknown): string | undefined {
  return JSON.stringify(value, (_key, current: unknown) => {
    if (!current || typeof current !== 'object' || Array.isArray(current)) return current
    const record = current as Record<string, unknown>
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, record[key]]))
  })
}

function sameCollections(a: Collections, b: Collections): boolean {
  return BACKUP_COLLECTIONS.every(collection => {
    const sorted = (records: Collections[typeof collection]) => [...records].sort((x, y) => x.id.localeCompare(y.id))
    return normalizedString(sorted(a[collection])) === normalizedString(sorted(b[collection]))
  })
}

function ensureLimits(document: BackupDocument): void {
  const active = document.schedules.filter(record => record.deletedAt === null)
  if (active.length > 10) {
    throw new BackupImportError('LIMIT', 'O resultado excederia 10 cronogramas ativos. Libere espaço antes de importar.')
  }
  const perSchedule = new Map<string, number>()
  for (const record of document.versions) {
    if (record.deletedAt !== null) continue
    const count = (perSchedule.get(record.scheduleId) ?? 0) + 1
    if (count > 10) {
      throw new BackupImportError('LIMIT', 'O resultado excederia 10 versões ativas por cronograma. Libere espaço antes de importar.')
    }
    perSchedule.set(record.scheduleId, count)
  }
}

/**
 * Importação 05.06: exige autorização explícita, decisões completas, arquivo idêntico
 * ao analisado e estado local inalterado. Lê e escreve as quatro stores na MESMA
 * transação readwrite. Qualquer falha aborta a transação integralmente.
 */
export async function importBackupJson(
  json: string,
  analysis: BackupAnalysis,
  choices: BackupConflictChoices,
  confirmed: boolean,
): Promise<BackupImportResult> {
  if (confirmed !== true) {
    throw new BackupImportError('NOT_CONFIRMED', 'Confirme explicitamente a importação antes de continuar.')
  }
  if (new TextEncoder().encode(json).byteLength > MAX_BACKUP_JSON_BYTES) {
    throw new BackupImportError('FILE_TOO_LARGE', 'O arquivo excede o limite de 16 MiB para importação JSON.')
  }
  const resolution = prepareBackupResolution(analysis, choices)
  if (!resolution.ready) {
    throw new BackupImportError('UNRESOLVED', 'Resolva explicitamente todos os conflitos antes de importar.')
  }
  let input: unknown
  try {
    input = JSON.parse(json.replace(/^\uFEFF/, '')) as unknown
  } catch {
    throw new BackupImportError('INVALID', 'JSON inválido. Nenhuma alteração foi aplicada.')
  }
  const imported = validateBackupDocument(input)
  if (normalizedString(imported) !== normalizedString(analysis.incoming)) {
    throw new BackupImportError('STALE', 'O arquivo mudou desde a análise. Selecione-o novamente.')
  }

  const database = await openAppDatabase()
  return new Promise<BackupImportResult>((resolve, reject) => {
    let transaction: IDBTransaction
    try {
      transaction = database.transaction([...BACKUP_COLLECTIONS], 'readwrite')
    } catch (error) {
      reject(error)
      return
    }
    const stores = {} as Record<BackupCollection, IDBObjectStore>
    const snapshot = {} as Collections
    let pending = BACKUP_COLLECTIONS.length
    let guardError: unknown = null
    let result: BackupImportResult = { added: 0, replaced: 0, keptLocal: 0, identical: 0 }
    const fail = (error: unknown) => {
      if (guardError !== null) return
      guardError = error
      try { transaction.abort() } catch { /* Já encerrada. */ }
    }

    transaction.oncomplete = () => resolve(result)
    transaction.onabort = () => reject(guardError ?? transaction.error ??
      new BackupImportError('TRANSACTION_FAILED', 'A importação foi revertida integralmente.'))
    transaction.onerror = () => { /* Abort da transação determina o resultado. */ }

    for (const collection of BACKUP_COLLECTIONS) {
      const store = transaction.objectStore(collection)
      stores[collection] = store
      const request = store.getAll()
      request.onerror = () => fail(new BackupImportError('TRANSACTION_FAILED', 'Falha ao ler registros locais para revalidação.'))
      request.onsuccess = () => {
        // As quatro respostas pertencem à mesma transação de escrita.
        ;(snapshot as Record<BackupCollection, unknown>)[collection] = request.result
        pending -= 1
        if (pending !== 0) return
        try {
          const current = validateBackupDocument({ ...analysis.baseline, ...snapshot })
          if (!sameCollections(analysis.baseline, current)) {
            throw new BackupImportError('STALE', 'Os dados locais mudaram desde a análise. Selecione o arquivo novamente.')
          }
          const merged = {} as Collections
          const writes: { collection: BackupCollection; record: unknown; isNew: boolean }[] = []
          const next: BackupImportResult = { added: 0, replaced: 0, keptLocal: 0, identical: 0 }
          for (const name of BACKUP_COLLECTIONS) {
            const present = new Map<string, unknown>(current[name].map(record => [record.id, record] as const))
            const combined = new Map(present)
            for (const record of imported[name]) {
              const local = present.get(record.id)
              if (local === undefined) {
                combined.set(record.id, record)
                writes.push({ collection: name, record, isNew: true })
                next.added += 1
              } else if (normalizedString(local) === normalizedString(record)) {
                next.identical += 1
              } else {
                const choice = choices[backupConflictKey({ collection: name, id: record.id })]
                if (choice === 'local') {
                  next.keptLocal += 1
                } else if (choice === 'backup') {
                  combined.set(record.id, record)
                  writes.push({ collection: name, record, isNew: false })
                  next.replaced += 1
                } else {
                  throw new BackupImportError('UNRESOLVED', 'Uma divergência não possui decisão explícita.')
                }
              }
            }
            ;(merged as Record<BackupCollection, unknown>)[name] = [...combined.values()]
          }
          // Valida TODA a mesclagem (inclusive referências entre stores) antes do primeiro write.
          validateBackupDocument({ ...imported, ...merged })
          ensureLimits({ ...imported, ...merged })
          for (const write of writes) {
            if (write.isNew) stores[write.collection].add(write.record)
            else stores[write.collection].put(write.record)
          }
          result = next
        } catch (error) {
          fail(error)
        }
      }
    }
  })
}