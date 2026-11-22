import type { BackupDocument } from './backupSchema.ts'
import { validateBackupDocument } from './backupValidator.ts'
import { createBackupDocument } from './exportBackup.ts'

export const BACKUP_COLLECTIONS = ['schedules', 'versions', 'customTemplates', 'drafts'] as const
export type BackupCollection = (typeof BACKUP_COLLECTIONS)[number]
export type BackupItemStatus = 'new' | 'identical' | 'conflict'

export interface BackupComparisonItem {
  collection: BackupCollection
  id: string
  status: BackupItemStatus
}

export interface BackupCollectionCounts {
  total: number
  new: number
  identical: number
  conflict: number
}

export interface BackupAnalysis {
  sourceSchemaVersion: number
  exportedAt: string
  counts: Record<BackupCollection, BackupCollectionCounts>
  items: BackupComparisonItem[]
  conflicts: BackupComparisonItem[]
}

// Compara o conteudo JSON canonico, sem confundir a ordem das chaves com alteracoes.
// Arrays continuam ordenados; diferencas de texto, data, lixeira e snapshot importam.
function canonicalJSON(value: unknown): string | undefined {
  return JSON.stringify(value, (_key, current: unknown) => {
    if (current === null || typeof current !== 'object' || Array.isArray(current)) {
      return current
    }
    const record = current as Record<string, unknown>
    return Object.fromEntries(Object.keys(record).sort().map(key => [key, record[key]]))
  })
}

/**
 * 05.04: valida primeiro o arquivo completo, depois captura o estado persistido
 * local numa transacao readonly. Apenas produz uma previa; nunca escreve no banco.
 * A futura importacao (05.06) deve revalidar o estado e os limites no commit atomico.
 */
export async function analyzeBackupDocument(value: unknown): Promise<BackupAnalysis> {
  const imported: BackupDocument = validateBackupDocument(value)
  // O validador garante a presenca e o tipo da versao de origem.
  const sourceSchemaVersion = (value as { schemaVersion: number }).schemaVersion
  const local = await createBackupDocument()
  const counts = {} as Record<BackupCollection, BackupCollectionCounts>
  const items: BackupComparisonItem[] = []

  for (const collection of BACKUP_COLLECTIONS) {
    const existing = new Map<string, unknown>(local[collection].map(record => [record.id, record] as const))
    const count: BackupCollectionCounts = {
      total: imported[collection].length,
      new: 0,
      identical: 0,
      conflict: 0,
    }
    for (const record of imported[collection]) {
      const localRecord = existing.get(record.id)
      const status: BackupItemStatus = localRecord === undefined
        ? 'new'
        : canonicalJSON(localRecord) === canonicalJSON(record)
          ? 'identical'
          : 'conflict'
      count[status] += 1
      items.push({ collection, id: record.id, status })
    }
    counts[collection] = count
  }

  return {
    sourceSchemaVersion,
    exportedAt: imported.exportedAt,
    counts,
    items,
    conflicts: items.filter(item => item.status === 'conflict'),
  }
}

/** Aceita somente JSON simples; um envelope criptografado fica fora do escopo. */
export async function analyzeBackupJson(text: string): Promise<BackupAnalysis> {
  if (text.trim().length === 0) {
    throw new Error('O arquivo de backup está vazio.')
  }
  let value: unknown
  try {
    value = JSON.parse(text.replace(/^\uFEFF/, '')) as unknown
  } catch {
    // Nao mostrar no erro fragmentos de um arquivo com dados pessoais.
    throw new Error('JSON inválido. Verifique se selecionou um arquivo de backup legível.')
  }
  return analyzeBackupDocument(value)
}