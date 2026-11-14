

import { expandRemovedBlockIds, type BlockDefinition, type TemplateDefinition } from '../templates/templateDefinition.ts'

export type HymnValues = {
  name?: string
  number?: string
}

export type MusicMessageValues = {
  song?: string
  responsible?: string
  link?: string
}

export type AnnouncementValues = {
  name?: string
  type?: 'Imagem' | 'Vídeo' | 'Áudio' | 'Indefinido' | string
}

export type BlockValues =
  | string
  | HymnValues
  | MusicMessageValues
  | { value?: string }
  | { items?: Array<HymnValues | AnnouncementValues> }
  | undefined

export type FormatterBlock = Pick<BlockDefinition, 'id' | 'title' | 'kind' | 'protectedValues' | 'formatting' | 'maxItems' | 'visibleWhenItemsIn' | 'removeTogetherWith'> & Partial<Pick<BlockDefinition, 'required'>>

export type FormatterTemplate = Pick<TemplateDefinition, 'id' | 'name' | 'headerName'> & {
  blocks: FormatterBlock[]
}

export type FormatScheduleOptions = {
  template: FormatterTemplate
  /** Aceita YYYY-MM-DD ou DD/MM/AAAA. */
  date: string
  /** Valores editáveis indexados pelo ID do bloco. */
  values?: Record<string, BlockValues>
  /** IDs de blocos opcionais removidos desta cópia. */
  removedBlockIds?: string[]
  /** Texto literal; não passar pelo trim ou pela formatação de campos. */
  freeTextBlocks?: readonly string[]
}

const EMPTY_VALUE = 'indefinido'
const EMPTY_TITLE_VALUE = 'Indefinido'

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function display(value: unknown, fallback = EMPTY_VALUE): string {
  return clean(value) || fallback
}

function readRecord(value: BlockValues): Record<string, unknown> {
  if (typeof value === 'string') return { value }

  if (value && typeof value === 'object' && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }

  return {}
}

function readItems(value: BlockValues): Array<Record<string, unknown>> {
  const record = readRecord(value)

  return Array.isArray(record.items)
    ? record.items.filter(
        (item): item is Record<string, unknown> =>
          Boolean(item) && typeof item === 'object' && !Array.isArray(item),
      )
    : []
}

function formatDate(date: string): string {
  const value = clean(date)
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  const brazilian = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value)

  if (iso) {
    const [, year, month, day] = iso
    const parsed = new Date(`${year}-${month}-${day}T00:00:00Z`)

    if (
      parsed.getUTCFullYear() !== Number(year) ||
      parsed.getUTCMonth() + 1 !== Number(month) ||
      parsed.getUTCDate() !== Number(day)
    ) {
      throw new Error(
        'Data inválida. Informe uma data real em AAAA-MM-DD ou DD/MM/AAAA.',
      )
    }

    return `${day}/${month}/${year}`
  }

  if (brazilian) {
    const [, day, month, year] = brazilian
    const parsed = new Date(`${year}-${month}-${day}T00:00:00Z`)

    if (
      parsed.getUTCFullYear() !== Number(year) ||
      parsed.getUTCMonth() + 1 !== Number(month) ||
      parsed.getUTCDate() !== Number(day)
    ) {
      throw new Error(
        'Data inválida. Informe uma data real em AAAA-MM-DD ou DD/MM/AAAA.',
      )
    }

    return value
  }

  throw new Error('Data inválida. Use AAAA-MM-DD ou DD/MM/AAAA.')
}

/** Os padrões preservam os contratos mínimos existentes do formatador. */
function formatLabel(block: FormatterBlock, title = block.title, marker = block.formatting?.marker ?? '● '): string {
  const label = `${marker}${title}${block.formatting?.punctuation ?? ':'}`
  return block.formatting?.boldLabel === false ? label : `*${label}*`
}

function withValue(block: FormatterBlock, label: string, value: string): string {
  const separator = block.formatting?.valuePosition === 'new-line' ? '\n' : ' '
  return `${label}${separator}${block.formatting?.valuePrefix ?? ''}${value}`
}

function canHideEmpty(block: FormatterBlock, defaultValue = false): boolean {
  return block.required !== true && (block.formatting?.hideWhenEmpty ?? defaultValue)
}

function formatHymn(block: FormatterBlock, nameValue: unknown, numberValue: unknown): string {
  const name = clean(nameValue)
  const number = clean(numberValue)
  const fallback = block.formatting?.emptyValue ?? EMPTY_VALUE
  const numberFallback = block.formatting?.secondaryEmptyValue ?? fallback
  if (!name && !number) return fallback
  return `${name || fallback}${block.formatting?.itemSeparator ?? '  - '}${number || numberFallback}`
}

function formatMusicMessage(block: FormatterBlock, value: BlockValues): string[] {
  const record = readRecord(value)
  const song = clean(record.song)
  const responsible = clean(record.responsible)
  const link = clean(record.link)
  if (!song && !responsible && !link && canHideEmpty(block)) return []

  const content = song && responsible
    ? `${song}${block.formatting?.itemSeparator ?? ' - '}${responsible}`
    : song || responsible
  const lines = [withValue(block, formatLabel(block), content || (block.formatting?.emptyValue ?? EMPTY_TITLE_VALUE))]

  if (link) {
    lines.push('', `${block.formatting?.linkMarker ?? ''}${block.formatting?.linkPrefix ?? 'Link: '}${link}`)
  }
  return lines
}

function formatTextBlock(block: FormatterBlock, value: BlockValues): string[] {
  const rawValue = readRecord(value).value
  if (!clean(rawValue) && canHideEmpty(block)) return []
  return [withValue(block, formatLabel(block), display(rawValue, block.formatting?.emptyValue ?? EMPTY_VALUE))]
}

function limitedItems(block: FormatterBlock, value: BlockValues): Array<Record<string, unknown>> {
  const limit = block.maxItems ?? (block.kind === 'hymn-group' ? 3 : 10)
  if (!Number.isSafeInteger(limit) || limit < 0) {
    throw new Error(`Limite de itens inválido no bloco ${block.id}.`)
  }
  return readItems(value).slice(0, limit)
}

function formatAnnouncements(block: FormatterBlock, value: BlockValues): string[] {
  const items = limitedItems(block, value)
  if (items.length === 0 && canHideEmpty(block)) return []
  const marker = block.formatting?.itemMarker ?? '• '
  const fallback = block.formatting?.emptyValue ?? EMPTY_VALUE
  const lines = items.map((item) => {
    const name = display(item.name, fallback)
    const type = display(item.type, block.formatting?.secondaryEmptyValue ?? EMPTY_TITLE_VALUE)
    return `${marker}${name}${block.formatting?.itemSeparator ?? ' - '}${type}`
  })
  return [formatLabel(block), '', ...(lines.length ? lines : [`${marker}${fallback}`])]
}

function formatHymnGroup(block: FormatterBlock, value: BlockValues): string[] {
  const items = limitedItems(block, value)
  if (items.length === 0 && canHideEmpty(block, true)) return []
  const marker = block.formatting?.itemMarker ?? '• '
  const itemLabel = block.formatting?.itemLabel ?? 'Hino'
  const lines = items.map((item, index) => withValue(
    block,
    formatLabel(block, `${itemLabel} ${index + 1}`, marker),
    formatHymn(block, item.name, item.number),
  ))
  return [formatLabel(block), '', ...(lines.length ? lines : [`${marker}${block.formatting?.emptyValue ?? EMPTY_VALUE}`])]
}

function formatHymnBlock(block: FormatterBlock, value: BlockValues): string[] {
  const record = readRecord(value)
  if (!clean(record.name) && !clean(record.number) && canHideEmpty(block)) return []
  return [withValue(block, formatLabel(block), formatHymn(block, record.name, record.number))]
}

function formatFixedBlock(block: FormatterBlock): string[] {
  const label = formatLabel(block)
  const value = block.protectedValues?.[0]
  // Um título estrutural não é considerado um campo vazio.
  return [value === undefined ? label : withValue(block, label, value)]
}

/**
 * Converte a definição em texto literal para WhatsApp sem modificar as entradas.
 * Regras especiais são declaradas nos modelos, não inferidas por seus IDs.
 */
export function formatWhatsAppSchedule(options: FormatScheduleOptions): string {
  const { template, values = {}, removedBlockIds = [] } = options
  const omitted = expandRemovedBlockIds(template.blocks, removedBlockIds)
  const date = formatDate(options.date)
  const output: string[] = [`\`\`\`${template.headerName ?? template.name} (${date})\`\`\``]

  // A dependência consulta a presença de itens, inclusive se a lista não for renderizada.
  // Mantém a semântica anterior dos momentos prévios; não infere relações por ID.
  const itemCounts = new Map<string, number>()
  for (const block of template.blocks) {
    if (block.kind === 'hymn-group' || block.kind === 'announcements') {
      itemCounts.set(block.id, limitedItems(block, values[block.id]).length)
    }
  }

  for (const block of template.blocks) {
    if (omitted.has(block.id)) continue
    if (block.visibleWhenItemsIn !== undefined && (itemCounts.get(block.visibleWhenItemsIn) ?? 0) === 0) continue

    let section: string[] = []
    switch (block.kind) {
      case 'fixed':
        section = formatFixedBlock(block)
        break
      case 'text':
        section = formatTextBlock(block, values[block.id])
        break
      case 'hymn':
        section = formatHymnBlock(block, values[block.id])
        break
      case 'hymn-group':
        section = formatHymnGroup(block, values[block.id])
        break
      case 'music-message':
        section = formatMusicMessage(block, values[block.id])
        break
      case 'announcements':
        section = formatAnnouncements(block, values[block.id])
        break
    }
    if (section.length > 0) output.push(section.join('\n'))
  }
  const structured = output.join('\n\n').trim()
  return options.freeTextBlocks?.length ? `${structured}\n\n${options.freeTextBlocks.join('\n\n')}` : structured
}
