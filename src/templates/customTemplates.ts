import type { CustomTemplateRecord } from '../backup/backupSchema.ts'
import { getOfficialTemplate } from './officialTemplates.ts'
import type { BlockDefinition, BlockKind, FieldDefinition, TemplateDefinition } from './templateDefinition.ts'
import { captureTemplateSnapshot } from './templateSnapshot.ts'

export const BLOCK_KINDS: ReadonlyArray<{ kind: BlockKind; label: string }> = [
  { kind: 'fixed', label: 'Fixo' }, { kind: 'text', label: 'Texto' },
  { kind: 'hymn', label: 'Hino' }, { kind: 'hymn-group', label: 'Grupo de hinos' },
  { kind: 'music-message', label: 'Mensagem musical' }, { kind: 'announcements', label: 'Anúncios' },
]

export function isCustomTemplateId(id: string): boolean {
  return !!id.trim() && id !== 'free-text' && !getOfficialTemplate(id) && !['__proto__', 'prototype', 'constructor'].includes(id)
}

function requireCustomId(id: string) {
  if (!isCustomTemplateId(id)) throw new Error('Identificador reservado ou inválido para modelo personalizado.')
}

function fieldsFor(kind: BlockKind): FieldDefinition[] {
  const field = (id: string, label: string, required = false): FieldDefinition => ({ id, label, required })
  switch (kind) {
    case 'fixed': return []
    case 'text': return [field('value', 'Conteúdo')]
    case 'hymn': case 'hymn-group': return [field('name', 'Nome do hino/música'), field('number', 'Número / coletânea')]
    case 'music-message': return [field('song', 'Nome da música'), field('responsible', 'Responsável'), { ...field('link', 'Link da música'), inputType: 'url' }]
    case 'announcements': return [field('name', 'Nome do anúncio'), field('type', 'Tipo')]
  }
}

/** Campos canônicos de cada tipo; definições antigas podem omitir os metadados. */
export function blockFields(block: BlockDefinition): FieldDefinition[] {
  return fieldsFor(block.kind).map(field => ({ ...field, ...block.fields?.find(item => item.id === field.id) }))
}

export function createBlock(kind: BlockKind, id: string = crypto.randomUUID()): BlockDefinition {
  return { id, title: BLOCK_KINDS.find(item => item.kind === kind)?.label ?? kind, kind,
    required: true, fields: fieldsFor(kind),
    ...(kind === 'hymn-group' ? { maxItems: 3 } : kind === 'announcements' ? { maxItems: 10 } : {}),
  }
}

export function createEmptyTemplate(id = `custom-${crypto.randomUUID()}`): TemplateDefinition {
  requireCustomId(id)
  return { id, name: 'Novo modelo', description: '', blocks: [] }
}

export function duplicateTemplate(source: TemplateDefinition, id = `custom-${crypto.randomUUID()}`): TemplateDefinition {
  requireCustomId(id)
  const copy = captureTemplateSnapshot(source)
  return { ...copy, id, name: `${copy.name} (Cópia)`, headerName: copy.headerName ? `${copy.headerName} (Cópia)` : undefined }
}

export function duplicateBlock(template: TemplateDefinition, blockId: string, id: string = crypto.randomUUID()): TemplateDefinition {
  const index = template.blocks.findIndex(block => block.id === blockId)
  if (index < 0 || template.blocks.some(block => block.id === id)) throw new Error('Bloco inexistente ou ID duplicado.')
  const original = template.blocks[index]
  const copy = { ...structuredClone(original), id, title: `${original.title} (Cópia)`, removeTogetherWith: undefined }
  return { ...template, blocks: [...template.blocks.slice(0, index + 1), copy, ...template.blocks.slice(index + 1)] }
}

export function moveBlock(template: TemplateDefinition, blockId: string, delta: -1 | 1): TemplateDefinition {
  const index = template.blocks.findIndex(block => block.id === blockId)
  const next = index + delta
  if (index < 0 || next < 0 || next >= template.blocks.length) return template
  const blocks = [...template.blocks]
  ;[blocks[index], blocks[next]] = [blocks[next], blocks[index]]
  return { ...template, blocks }
}

export function removeBlock(template: TemplateDefinition, blockId: string): TemplateDefinition {
  return { ...template, blocks: template.blocks.filter(block => block.id !== blockId).map(block => ({ ...block,
    ...(block.visibleWhenItemsIn === blockId ? { visibleWhenItemsIn: undefined } : {}),
    ...(block.removeTogetherWith ? { removeTogetherWith: block.removeTogetherWith.filter(id => id !== blockId) } : {}),
  })) }
}

export function readCustomTemplateDefinition(record: CustomTemplateRecord): TemplateDefinition {
  requireCustomId(record.id)
  const definition = captureTemplateSnapshot(record.definition, record.id)
  if (!definition.blocks.length) throw new Error('Definição sem blocos.')
  for (const block of definition.blocks) {
    const supported = new Set(fieldsFor(block.kind).map(field => field.id))
    if (block.fields?.some(field => !supported.has(field.id))) throw new Error('Campo incompatível com o tipo do bloco.')
  }
  if (definition.name !== record.name || definition.description !== record.description) throw new Error('Metadados do modelo não correspondem à definição.')
  return definition
}

export function makeCustomTemplateRecord(template: TemplateDefinition, previous: CustomTemplateRecord | null = null, now = new Date().toISOString()): CustomTemplateRecord {
  requireCustomId(template.id)
  if (previous && previous.id !== template.id) throw new Error('Não é possível trocar o ID de um modelo existente.')
  const definition = captureTemplateSnapshot(template, template.id)
  if (!definition.blocks.length) throw new Error('Adicione pelo menos um bloco ao modelo.')
  const timestamp = Date.parse(now)
  const previousTimestamp = previous ? Date.parse(previous.updatedAt) : -Infinity
  if (!Number.isFinite(timestamp) || (previous && !Number.isFinite(previousTimestamp))) throw new Error('Data de atualização inválida.')
  const updatedAt = new Date(Math.max(timestamp, previousTimestamp + 1)).toISOString()
  const record = { id: definition.id, name: definition.name, description: definition.description, definition,
    createdAt: previous?.createdAt ?? updatedAt, updatedAt }
  readCustomTemplateDefinition(record)
  return record
}
