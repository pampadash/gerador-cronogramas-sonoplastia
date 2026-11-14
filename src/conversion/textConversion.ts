import { formatWhatsAppSchedule, type BlockValues } from '../formatter/whatsappFormatter.ts'
import { expandRemovedBlockIds, type BlockDefinition, type TemplateDefinition } from '../templates/templateDefinition.ts'
import { validateVideoUrl } from '../validation/videoUrl.ts'

export type ConversionSegment = { raw: string; blockId?: string; title?: string; value?: BlockValues; headerDate?: string }
export type ConversionResult = { source: string; segments: ConversionSegment[]; status: 'complete' | 'partial' | 'none'; recognizedCount: number; date?: string }
export type ConflictChoice = 'existing' | 'converted'
export type ConversionConflict = { id: string; title: string; existing: BlockValues; converted: BlockValues }
export type ConversionPlan = { values: Record<string, BlockValues>; freeTextBlocks: string[]; conflicts: ConversionConflict[]; unresolved: boolean }

const clean = (s: string) => s.trim()
function label(block: BlockDefinition, title = block.title, marker = block.formatting?.marker ?? '● '): string {
  const literal = `${marker}${title}${block.formatting?.punctuation ?? ':'}`
  return block.formatting?.boldLabel === false ? literal : `*${literal}*`
}
function matchLabel(line: string, block: BlockDefinition, title = block.title, marker?: string): string | null {
  const p = block.formatting?.punctuation ?? ':'
  const variants = [...new Set([label(block, title, marker), `${title}${p}`, `${title}:`, `${marker ?? block.formatting?.marker ?? '● '}${title}${p}`])].sort((a,b) => b.length-a.length)
  for (const v of variants) {
    if (line === v) return ''
    if (line.startsWith(v) && /^\s/.test(line.slice(v.length))) return line.slice(v.length).trim()
  }
  if ((block.kind === 'fixed' || block.kind === 'hymn-group' || block.kind === 'announcements') && line === title) return ''
  return null
}
function blankValue(value: string, fallback: string): string {
  return value === fallback || /^indefinido$/i.test(value) ? '' : value
}
function pair(value: string, separator: string): [string, string] | null {
  if (!separator) return null
  const at = value.indexOf(separator)
  if (at < 0 || value.indexOf(separator, at + separator.length) >= 0) return null
  const first = value.slice(0, at).trim(), second = value.slice(at + separator.length).trim()
  return first && second ? [first, second] : null
}
function parsePair(value: string, block: BlockDefinition, defaultSeparator: string): [string,string] | null {
  // A forma declarada é prioritária; aceita o separador simples de textos digitados.
  const separator = block.formatting?.itemSeparator ?? defaultSeparator
  if (separator && value.includes(separator)) return pair(value, separator)
  return pair(value, ' - ')
}
function hymn(value: string, block: BlockDefinition): BlockValues | null {
  const fallback = block.formatting?.emptyValue ?? 'indefinido'
  if (value === fallback || /^indefinido$/i.test(value)) return { name: '', number: '' }
  const parts = parsePair(value, block, '  - ')
  return parts ? { name: blankValue(parts[0], fallback), number: blankValue(parts[1], block.formatting?.secondaryEmptyValue ?? fallback) } : null
}
function dateFromHeader(line: string, template: TemplateDefinition): string | undefined {
  const raw = line.startsWith('```') && line.endsWith('```') ? line.slice(3,-3) : line
  const match = /^(.*) \((\d{2}\/\d{2}\/\d{4}|\d{4}-\d{2}-\d{2})\)$/.exec(raw)
  if (!match || match[1] !== (template.headerName ?? template.name)) return undefined
  const date = match[2].includes('/') ? match[2].split('/').reverse().join('-') : match[2]
  try { formatWhatsAppSchedule({ template: { ...template, blocks: [] }, date }); return date } catch { return undefined }
}
function prefixValue(raw: string, block: BlockDefinition): string | null {
  const prefix = block.formatting?.valuePrefix ?? ''
  if (!prefix) return raw
  // Rótulos inline podem omitir o prefixo; continuações são verificadas separadamente.
  return raw.startsWith(prefix) ? raw.slice(prefix.length) : raw
}
function parseScalar(block: BlockDefinition, raw: string): BlockValues | null {
  const value = prefixValue(raw, block)
  if (value === null) return null
  if (block.kind === 'text') return { value: blankValue(value, block.formatting?.emptyValue ?? 'indefinido') }
  if (block.kind === 'hymn') return hymn(value, block)
  if (block.kind === 'music-message') {
    if (value === (block.formatting?.emptyValue ?? 'Indefinido') || /^indefinido$/i.test(value)) return { song: '', responsible: '', link: '' }
    const parts = parsePair(value, block, ' - ')
    // Uma única palavra pode ser música ou responsável: não inventar classificação.
    return parts ? { song: parts[0], responsible: parts[1], link: '' } : null
  }
  return null
}

/** Reconhecimento conservador por rótulos declarados. Nenhuma linha ambígua é descartada. */
export function recognizeText(source: string, template: TemplateDefinition): ConversionResult {
  const lines = (source.match(/[^\r\n]*(?:\r\n|\n|\r|$)/g) ?? []).filter(s => s !== '')
  const text = lines.map(clean)
  const matches = text.map(line => template.blocks.flatMap(block => {
    const value = matchLabel(line, block)
    return value === null ? [] : [{ block, value }]
  }))
  // Rótulos repetidos só são desambiguados por dois vizinhos únicos e ordenados.
  // Sem contexto suficiente, a linha continua literal (não escolher pela ocorrência).
  const blockIndex = new Map(template.blocks.map((block, index) => [block.id, index]))
  const anchors = matches.map(items => items.length === 1 ? blockIndex.get(items[0].block.id) : undefined)
  const nextAnchor: Array<number | undefined> = new Array(lines.length)
  let next: number | undefined
  for (let i = lines.length - 1; i >= 0; i--) { nextAnchor[i] = next; if (anchors[i] !== undefined) next = anchors[i] }
  let previous: number | undefined
  for (let i = 0; i < lines.length; i++) {
    if (anchors[i] !== undefined) { previous = anchors[i]; continue }
    const after = nextAnchor[i]
    if (matches[i].length > 1 && previous !== undefined && after !== undefined && previous < after) {
      const before = previous
      const narrowed = matches[i].filter(item => { const index = blockIndex.get(item.block.id)!; return index > before && index < after })
      if (narrowed.length === 1) matches[i] = narrowed
    }
  }
  const candidates: Array<ConversionSegment & { start: number; end: number }> = []
  for (let i = 0; i < lines.length; i++) {
    const headerDate = dateFromHeader(text[i], template)
    if (headerDate && matches[i].length === 0) { candidates.push({ start: i, end: i + 1, raw: lines[i], headerDate }); continue }
    if (matches[i].length !== 1) continue
    const { block, value } = matches[i][0]
    let end = i + 1, rawValue = value
    let parsed: BlockValues | null
    if (block.kind === 'fixed') {
      const expected = block.protectedValues?.[0] ?? ''
      if (block.formatting?.valuePosition === 'new-line' && !rawValue && expected && text[end] === `${block.formatting?.valuePrefix ?? ''}${expected}`) { rawValue = text[end]; end++ }
      if (rawValue !== (expected ? `${block.formatting?.valuePrefix ?? ''}${expected}` : '')) continue
      candidates.push({ start: i, end, raw: lines.slice(i,end).join(''), blockId: block.id, title: block.title }); i = end-1; continue
    }
    if (block.kind === 'hymn-group' || block.kind === 'announcements') {
      if (rawValue) continue
      let j = end
      while (j < lines.length && !text[j]) j++
      const items: Array<{ name?: string; number?: string; type?: string }> = []
      const limit = block.maxItems ?? (block.kind === 'hymn-group' ? 3 : 10)
      const marker = block.formatting?.itemMarker ?? '• '
      const fallback = block.formatting?.emptyValue ?? 'indefinido'
      if (text[j] === `${marker}${fallback}`.trim()) { end = j+1; parsed = { items: [] } }
      else {
        while (j < lines.length && matches[j].length === 0) {
          if (block.kind === 'hymn-group') {
            const itemTitle = `${block.formatting?.itemLabel ?? 'Hino'} ${items.length+1}`
            let item = matchLabel(text[j], block, itemTitle, marker)
            let next = j+1
            if (item === '' && block.formatting?.valuePosition === 'new-line' && text[next] && matches[next].length === 0) { item = text[next]; next++ }
            if (item === null) break
            const v = hymn(prefixValue(item, block) ?? '', block)
            if (!v || typeof v !== 'object' || !('name' in v)) break
            items.push(v); j = next
          } else {
            if (!text[j].startsWith(marker) || !marker) break
            const parts = parsePair(text[j].slice(marker.length), block, ' - ')
            if (!parts || !['Imagem','Vídeo','Áudio','Indefinido'].includes(parts[1])) break
            items.push({ name: blankValue(parts[0], fallback), type: parts[1] }); j++
          }
        }
        // Não truncar listas excedentes nem converter apenas o início de uma lista ambígua.
        if (!items.length || items.length > limit) continue
        parsed = { items }; end = j
      }
    } else {
      if (!rawValue && block.formatting?.valuePosition === 'new-line' && text[end] && matches[end].length === 0) {
        const requiredPrefix = block.formatting?.valuePrefix ?? ''
        if (!requiredPrefix || text[end].startsWith(requiredPrefix)) { rawValue = text[end]; end++ }
      }
      if (!rawValue && value === '' && block.formatting?.valuePosition === 'new-line') continue
      parsed = parseScalar(block, rawValue)
      if (parsed && block.kind === 'music-message') {
        let next = end
        while (next < lines.length && !text[next]) next++
        const marker = block.formatting?.linkMarker ?? ''
        const linkPrefix = block.formatting?.linkPrefix ?? 'Link: '
        // Quando não há prefixo, aceitar também a forma legada com Link:.
        // A linha inteira deve ser uma URL HTTP(S) válida após o marcador declarado.
        const prefixes = linkPrefix === '' ? [`${marker}Link: `, marker] : [`${marker}${linkPrefix}`]
        const linkLine = text[next]
        if (linkLine && matches[next].length === 0) {
          for (const prefix of prefixes) {
            if (!linkLine.startsWith(prefix)) continue
            const link = linkLine.slice(prefix.length).trim()
            if (/^https?:\/\/\S+$/i.test(link) && validateVideoUrl(link) === null) {
              parsed = { ...(parsed as object), link }; end = next+1; break
            }
          }
        }
      }
    }
    if (parsed !== null) { candidates.push({ start: i, end, raw: lines.slice(i,end).join(''), blockId: block.id, title: block.title, value: parsed }); i = end-1 }
  }
  const counts = new Map<string, number>()
  for (const c of candidates) { const key = c.blockId ?? '@header'; counts.set(key, (counts.get(key) ?? 0) + 1) }
  const valid = new Map(candidates.filter(c => counts.get(c.blockId ?? '@header') === 1).map(c => [c.start,c]))
  const segments: ConversionSegment[] = []
  let unknown = ''
  const flush = () => { if (unknown.trim()) segments.push({ raw: unknown }); unknown = '' }
  for (let i = 0; i < lines.length;) {
    const c = valid.get(i)
    if (!c) { unknown += lines[i++]; continue }
    flush()
    const { start: _start, end, ...segment } = c
    void _start
    segments.push(segment); i = end
  }
  flush()
  const recognizedCount = segments.filter(s => s.blockId !== undefined && s.value !== undefined).length
  const date = segments.find(s => s.headerDate)?.headerDate
  return { source, segments, recognizedCount, date, status: recognizedCount === 0 ? 'none' : segments.some(s => !s.blockId && !s.headerDate) ? 'partial' : 'complete' }
}

function populated(value: unknown): boolean {
  if (typeof value === 'string') return !!value.trim() && !/^indefinido$/i.test(value.trim())
  if (Array.isArray(value)) return value.length > 0
  return !!value && typeof value === 'object' && Object.values(value).some(populated)
}
function equivalent(a: unknown, b: unknown): boolean {
  if (a === b) return true
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v,i) => equivalent(v,b[i]))
  if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
    const x = a as Record<string,unknown>, y = b as Record<string,unknown>
    return [...new Set([...Object.keys(x),...Object.keys(y)])].every(key => equivalent(x[key] ?? '',y[key] ?? ''))
  }
  return false
}
export function planConversion(result: ConversionResult, template: TemplateDefinition, existing: Record<string, BlockValues>, removedBlockIds: string[], existingFragments: string[], choices: Record<string, ConflictChoice> = {}): ConversionPlan {
  const values = { ...existing }, freeTextBlocks = [...existingFragments], conflicts: ConversionConflict[] = []
  const omitted = expandRemovedBlockIds(template.blocks, removedBlockIds)
  for (const s of result.segments) {
    if (s.headerDate) continue
    if (!s.blockId || omitted.has(s.blockId)) { freeTextBlocks.push(s.raw); continue }
    if (s.value === undefined) continue
    const old = existing[s.blockId]
    if (populated(old) && !equivalent(old, s.value)) {
      conflicts.push({ id: s.blockId, title: s.title ?? s.blockId, existing: old, converted: s.value })
      if (choices[s.blockId] !== 'converted') { freeTextBlocks.push(s.raw); continue }
    }
    values[s.blockId] = s.value
  }
  return { values, freeTextBlocks, conflicts, unresolved: conflicts.some(c => !choices[c.id]) }
}
