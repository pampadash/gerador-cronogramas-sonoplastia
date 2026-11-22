import type { BackupAnalysis, BackupComparisonItem } from './analyzeBackup.ts'

export type BackupConflictChoice = 'local' | 'backup'
export type BackupConflictChoices = Readonly<Record<string, BackupConflictChoice>>

export interface BackupFieldDifference {
  field: string
  local: string
  backup: string
}

export interface BackupDifferenceSummary {
  total: number
  visible: BackupFieldDifference[]
}

function sortedJSON(value: unknown): string | undefined {
  return JSON.stringify(value, (_key, current: unknown) => {
    if (current === null || typeof current !== 'object' || Array.isArray(current)) return current
    const object = current as Record<string, unknown>
    return Object.fromEntries(Object.keys(object).sort().map(key => [key, object[key]]))
  })
}

/** Compara campos de primeiro nível; valores aninhados continuam íntegros e ordenados. */
export function describeBackupDifference(local: unknown, backup: unknown): BackupDifferenceSummary {
  const original = local as Record<string, unknown>
  const incoming = backup as Record<string, unknown>
  const fields = Array.from(new Set([...Object.keys(original), ...Object.keys(incoming)])).sort()
  const visible: BackupFieldDifference[] = []
  let total = 0
  for (const field of fields) {
    const a = sortedJSON(original[field])
    const b = sortedJSON(incoming[field])
    if (a === b) continue
    total += 1
    if (visible.length < 12) {
      // A comparação ocorre somente no navegador; a UI exibe trechos curtos sob demanda.
      // Centraliza a previa no primeiro caractere realmente diferente,
      // inclusive quando o valor e um objeto/array grande e o prefixo coincide.
      const localText = a ?? '(campo ausente)'
      const backupText = b ?? '(campo ausente)'
      let difference = 0
      while (
        difference < localText.length &&
        difference < backupText.length &&
        localText[difference] === backupText[difference]
      ) difference += 1
      const start = Math.max(0, difference - 50)
      const preview = (value: string): string => {
        const prefix = start > 0 ? '…' : ''
        const space = 180 - prefix.length
        const needsSuffix = start + space < value.length
        const end = start + space - (needsSuffix ? 1 : 0)
        return prefix + value.slice(start, end) + (end < value.length ? '…' : '')
      }
      visible.push({ field, local: preview(localText), backup: preview(backupText) })
    }
  }
  return { total, visible }
}

export function backupConflictKey(item: Pick<BackupComparisonItem, 'collection' | 'id'>): string {
  return JSON.stringify([item.collection, item.id])
}

export interface BackupResolutionPreview {
  total: number
  reviewed: number
  unresolved: number
  keepLocal: number
  useBackup: number
  ready: boolean
  decisions: { collection: BackupComparisonItem['collection']; id: string; choice: BackupConflictChoice }[]
}

/** Modelo puro: nunca escreve dados e nunca presume uma autorização de sobrescrita. */
export function prepareBackupResolution(
  analysis: Pick<BackupAnalysis, 'conflicts'>,
  choices: BackupConflictChoices,
): BackupResolutionPreview {
  const decisions: BackupResolutionPreview['decisions'] = []
  let keepLocal = 0
  let useBackup = 0
  for (const conflict of analysis.conflicts) {
    const choice = choices[backupConflictKey(conflict)]
    if (choice !== 'local' && choice !== 'backup') continue
    decisions.push({ collection: conflict.collection, id: conflict.id, choice })
    if (choice === 'local') keepLocal += 1
    else useBackup += 1
  }
  const total = analysis.conflicts.length
  const reviewed = decisions.length
  return {
    total,
    reviewed,
    unresolved: total - reviewed,
    keepLocal,
    useBackup,
    ready: reviewed === total,
    decisions,
  }
}
