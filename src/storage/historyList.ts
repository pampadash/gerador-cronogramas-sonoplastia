import type { ScheduleRecord, ScheduleVersionRecord } from '../backup/backupSchema.ts'
import { resolveTemplateSnapshot } from '../templates/templateSnapshot.ts'

export interface ScheduleListItem {
  schedule: ScheduleRecord
  latestVersion: ScheduleVersionRecord | null
  versionCount: number
  activeVersionIds: string[]
}

export function historyTemplateLabel(version: ScheduleVersionRecord | null): string {
  if (!version) return 'Sem versão registrada'
  if (version.content.mode === 'free-text') return 'Texto livre'
  return resolveTemplateSnapshot(version.content)?.name ?? `Modelo histórico não resolvido (${version.content.templateId})`
}

export function historyType(version: ScheduleVersionRecord | null): string {
  if (!version) return 'empty'
  return version.content.mode === 'free-text' ? 'free-text' : `visual:${version.content.templateId}`
}

function isoDate(value: string): string {
  const brazilian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value)
  const iso = brazilian ? `${brazilian[3]}-${brazilian[2]}-${brazilian[1]}` : value
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const parsed = new Date(`${iso}T00:00:00.000Z`)
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === iso ? iso : ''
}

export function historyDateLabel(value: string): string {
  const iso = isoDate(value)
  return iso ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : 'Data não informada'
}

function searchable(value: string): string {
  return value.normalize('NFD').replace(/\p{M}/gu, '').toLocaleLowerCase('pt-BR').trim()
}

export function historyTypeOptions(items: ScheduleListItem[]): { value: string; label: string }[] {
  const labels = new Map<string, string>()
  for (const { latestVersion } of items) {
    const key = historyType(latestVersion)
    if (!labels.has(key)) labels.set(key, historyTemplateLabel(latestVersion))
  }
  return Array.from(labels, ([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label, 'pt-BR') || a.value.localeCompare(b.value))
}

export function filterHistory(items: ScheduleListItem[], query: string, type: string): ScheduleListItem[] {
  const terms = searchable(query).split(/\s+/).filter(Boolean)
  return items.filter(({ schedule, latestVersion }) => {
    if (type && historyType(latestVersion) !== type) return false
    const date = latestVersion?.date ?? ''
    const text = searchable([schedule.name, date, isoDate(date), historyDateLabel(date), historyTemplateLabel(latestVersion)].join(' '))
    return terms.every(term => text.includes(term))
  }).sort((a, b) => {
    const dateA = isoDate(a.latestVersion?.date ?? '')
    const dateB = isoDate(b.latestVersion?.date ?? '')
    return dateB.localeCompare(dateA) || b.schedule.updatedAt.localeCompare(a.schedule.updatedAt) || a.schedule.id.localeCompare(b.schedule.id)
  })
}
