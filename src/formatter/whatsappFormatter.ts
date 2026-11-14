

import type { BlockDefinition, TemplateDefinition } from '../templates/templateDefinition.ts'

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

export type FormatterBlock = Pick<BlockDefinition, 'id' | 'title' | 'kind' | 'protectedValues'>

export type FormatterTemplate = Pick<TemplateDefinition, 'id' | 'name'> & {
  blocks: FormatterBlock[]
}

export type FormatScheduleOptions = {
  template: FormatterTemplate
  /** Aceita YYYY-MM-DD ou DD/MM/AAAA. */
  date: string
  /** Valores editáveis indexados pelo ID do bloco oficial. */
  values?: Record<string, BlockValues>
  /** IDs de blocos opcionais removidos desta cópia. */
  removedBlockIds?: string[]
}

const EMPTY_VALUE = 'indefinido'
const EMPTY_TITLE_VALUE = 'Indefinido'
const MAX_ANNOUNCEMENTS = 10
const MAX_CONGREGATIONAL_HYMNS = 3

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

function formatHymn(nameValue: unknown, numberValue: unknown): string {
  const name = clean(nameValue)
  const number = clean(numberValue)

  if (!name && !number) return EMPTY_VALUE

  return `${name || EMPTY_VALUE}  - ${number || EMPTY_VALUE}`
}

function formatMusicMessage(value: BlockValues, sunday: boolean): string[] {
  const record = readRecord(value)
  const song = clean(record.song)
  const responsible = clean(record.responsible)
  const link = clean(record.link)

  const content =
    song && responsible
      ? `${song} - ${responsible}`
      : song || responsible

  const lines = [
    `*● Mensagem Musical:* ${content || EMPTY_TITLE_VALUE}`,
  ]

  if (link) {
    lines.push('', `${sunday ? '• ' : ''}Link: ${link}`)
  }

  return lines
}

function formatTextBlock(blockId: string, title: string, value: BlockValues): string {
  const record = readRecord(value)
  const rawValue = record.value

  const isVideoLink = [
    'world-mission-report',
    'prove-and-see',
    'last-year-prove-and-see',
  ].includes(blockId)

  if (isVideoLink) {
    const link = clean(rawValue)
    return `*● ${title}:*\n${link ? `Link: ${link}` : `Link: ${EMPTY_VALUE}`}`
  }

  const isRegency =
    title === 'Regência' || title === 'Cantor(a) do Dia'
  const fallback = isRegency ? EMPTY_TITLE_VALUE : EMPTY_VALUE
  const prefix = isRegency ? '' : '● '

  return `*${prefix}${title}:* ${display(rawValue, fallback)}`
}

function formatAnnouncements(value: BlockValues): string[] {
  const items = readItems(value).slice(0, MAX_ANNOUNCEMENTS)

  const lines = items.map((item) => {
    const name = display(item.name)
    const type = display(item.type, EMPTY_TITLE_VALUE)

    return `• ${name} - ${type}`
  })

  return [
    '*● Anúncios:*',
    '',
    ...(lines.length ? lines : [`• ${EMPTY_VALUE}`]),
  ]
}

function formatHymnGroup(title: string, value: BlockValues): string[] {
  const items = readItems(value).slice(0, MAX_CONGREGATIONAL_HYMNS)

  if (items.length === 0) return []

  return [
    `*● ${title}:*`,
    '',
    ...items.map(
      (item, index) =>
        `*• Hino ${index + 1}:* ${formatHymn(item.name, item.number)}`,
    ),
  ]
}

function formatHymnBlock(title: string, value: BlockValues): string {
  const record = readRecord(value)

  return `*● ${title}:* ${formatHymn(record.name, record.number)}`
}

function formatFixedBlock(
  blockId: string,
  title: string,
  protectedValues?: string[],
): string {
  if (blockId === 'sermon') return '*● Sermão*'
  if (blockId === 'opening-prayer') return '*● Oração Inicial*'
  if (blockId === 'opening-intercessory-prayer') {
    return '*● Oração Inicial Intercessora*'
  }
  if (blockId === 'intercessory-prayer') {
    return '*● Oração Intercessora*'
  }
  if (blockId === 'closing-prayer') return '*● Oração Final*'
  if (blockId === 'lesson-study') return '*● Estudo da Lição*'

  if (blockId === 'tithes-and-offerings') {
    return `*● ${title}:* ${protectedValues?.[0] ?? 'Quero Ofertar'}`
  }

  if (blockId === 'exit-music') {
    return `*● ${title}:* ${protectedValues?.[0] ?? 'Permaneça Em Mim'}`
  }

  return `*● ${title}:*`
}

/**
 * Converts a schedule template into literal WhatsApp text.
 * This function is pure and does not mutate inputs.
 */
export function formatWhatsAppSchedule(
  options: FormatScheduleOptions,
): string {
  const {
    template,
    values = {},
    removedBlockIds = [],
  } = options

  const date = formatDate(options.date)
  const isSaturday = template.id === 'saturday'
  const isSunday = template.id === 'sunday'
  const headerName = isSaturday
    ? 'Culto de Sábado'
    : isSunday
      ? 'Culto de Domingo'
      : template.name
  const output: string[] = [`\`\`\`${headerName} (${date})\`\`\``]

  const groupToMoment: Record<string, string> = isSaturday
    ? {
        'congregational-hymns-sabbath-school': 'pre-moments-1',
        'congregational-hymns-worship': 'pre-moments-2',
      }
    : { 'congregational-hymns': 'pre-moments' }

  const hymnGroups = new Map<string, number>()

  for (const block of template.blocks) {
    if (block.kind === 'hymn-group') {
      hymnGroups.set(block.id, readItems(values[block.id]).length)
    }
  }

  for (const block of template.blocks) {
    if (removedBlockIds.includes(block.id)) continue

    const relatedGroup = Object.entries(groupToMoment).find(
      ([, momentId]) => momentId === block.id,
    )?.[0]

    if (relatedGroup && (hymnGroups.get(relatedGroup) ?? 0) === 0) {
      continue
    }

    let section: string[] = []

    switch (block.kind) {
      case 'fixed':
        section = [
          formatFixedBlock(block.id, block.title, block.protectedValues),
        ]
        break

      case 'text':
        section = [formatTextBlock(block.id, block.title, values[block.id])]
        break

      case 'hymn':
        section = [formatHymnBlock(block.title, values[block.id])]
        break

      case 'hymn-group':
        section = formatHymnGroup(block.title, values[block.id])
        break

      case 'music-message':
        section = formatMusicMessage(values[block.id], isSunday)
        break

      case 'announcements':
        section = formatAnnouncements(values[block.id])
        break
    }

    if (section.length > 0) {
      output.push(section.join('\n'))
    }
  }

  return output.join('\n\n').trim()
}
