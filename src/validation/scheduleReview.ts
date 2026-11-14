import type { BlockValues } from '../formatter/whatsappFormatter.ts'
import { blockFields } from '../templates/customTemplates.ts'
import { expandRemovedBlockIds, type TemplateDefinition } from '../templates/templateDefinition.ts'
import { validateVideoUrl } from './videoUrl.ts'

export type ReviewIssue = { blockId: string; label: string; severity: 'warning' | 'error'; message: string }
function str(value: unknown): string { return typeof value === 'string' ? value.trim() : '' }
function empty(value: unknown, fallback?: string): boolean { const s = str(value); return !s || /^indefinido$/i.test(s) || (fallback !== undefined && s === fallback) }
function record(value: unknown): Record<string, unknown> { return typeof value === 'string' ? { value } : value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string,unknown> : {} }
export function reviewSchedule(template: TemplateDefinition, values: Record<string, BlockValues>, removedBlockIds: string[]): ReviewIssue[] {
  const issues: ReviewIssue[] = [], omitted = expandRemovedBlockIds(template.blocks, removedBlockIds)
  const itemCount = (id: string) => { const r = record(values[id]); return Array.isArray(r.items) ? r.items.length : 0 }
  for (const block of template.blocks) {
    if (omitted.has(block.id) || block.kind === 'fixed' || (block.visibleWhenItemsIn && itemCount(block.visibleWhenItemsIn) === 0)) continue
    const data = record(values[block.id]), fields = blockFields(block)
    const fallback = block.formatting?.emptyValue ?? (block.kind === 'music-message' ? 'Indefinido' : 'indefinido')
    const secondary = block.formatting?.secondaryEmptyValue ?? fallback
    const add = (label: string, message: string, severity: ReviewIssue['severity'] = 'warning') => issues.push({ blockId: block.id, label, severity, message })
    const list = block.kind === 'hymn-group' || block.kind === 'announcements'
    const items = list && Array.isArray(data.items) ? data.items.map(record) : list ? [] : [data]
    const allEmpty = list ? items.length === 0 : fields.every(f => empty(data[f.id], f.id === 'number' || f.id === 'type' ? secondary : fallback))
    if (!block.required && allEmpty && (block.formatting?.hideWhenEmpty ?? block.kind === 'hymn-group')) continue
    if (list && items.length > (block.maxItems ?? (block.kind === 'hymn-group' ? 3 : 10))) add(block.title, 'A lista excede o limite do modelo; reduza antes de salvar.', 'error')
    if (block.required && (list ? items.length === 0 || items.every(item => fields.every(f => empty(item[f.id], f.id === 'type' || f.id === 'number' ? secondary : fallback))) : fields.every(f => empty(data[f.id], f.id === 'number' ? secondary : fallback)))) {
      add(block.title, 'Bloco obrigatório sem conteúdo; revise o marcador de substituição.', fallback.trim() ? 'warning' : 'error')
    }
    for (const [index,item] of items.entries()) {
      for (const field of fields) {
        const label = `${block.title}${list ? ` — item ${index+1}` : ''} — ${field.label}`
        const fieldFallback = field.id === 'number' || field.id === 'type' ? secondary : fallback
        if (field.required && empty(item[field.id], fieldFallback)) add(label, 'Campo obrigatório não preenchido.', fieldFallback.trim() ? 'warning' : 'error')
        if (field.inputType === 'url' && str(item[field.id]) && !empty(item[field.id], fieldFallback) && validateVideoUrl(str(item[field.id])) === 'invalid') add(label, 'Link HTTP(S) inválido; revise antes de compartilhar.')
      }
    }
  }
  return issues
}
