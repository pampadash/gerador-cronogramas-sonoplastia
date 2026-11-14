import type { ScheduleContent } from '../backup/backupSchema.ts'
import type { BlockDefinition, BlockFormatting, BlockKind, FieldDefinition, TemplateDefinition } from './templateDefinition.ts'

type VisualContent = Extract<ScheduleContent, { mode: 'visual' }>
type UnknownRecord = Record<string, unknown>

const kinds: readonly BlockKind[] = ['fixed', 'text', 'hymn', 'hymn-group', 'music-message', 'announcements']

function invalid(path: string): never {
  throw new Error(`Definição de modelo inválida: ${path}.`)
}

function record(value: unknown, path: string): UnknownRecord {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(path)
  const prototype = Object.getPrototypeOf(value)
  if (prototype !== Object.prototype && prototype !== null) invalid(path)
  return value as UnknownRecord
}

function text(value: unknown, path: string, allowEmpty = false): string {
  if (typeof value !== 'string' || (!allowEmpty && !value.trim())) invalid(path)
  return value
}

function id(value: unknown, path: string): string {
  const result = text(value, path)
  if (['__proto__', 'prototype', 'constructor'].includes(result)) invalid(path)
  return result
}

function bool(value: unknown, path: string): boolean {
  if (typeof value !== 'boolean') invalid(path)
  return value
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) invalid(path)
  return value
}

function unique(items: { id: string }[], path: string) {
  if (new Set(items.map(item => item.id)).size !== items.length) invalid(path)
}

function formatting(value: unknown, path: string): BlockFormatting {
  const input = record(value, path)
  const result: BlockFormatting = {}
  const strings = ['marker', 'punctuation', 'valuePrefix', 'emptyValue', 'secondaryEmptyValue', 'itemMarker', 'itemLabel', 'itemSeparator', 'linkMarker', 'linkPrefix'] as const
  for (const key of strings) {
    if (input[key] !== undefined) result[key] = text(input[key], `${path}.${key}`, true)
  }
  for (const key of ['boldLabel', 'hideWhenEmpty'] as const) {
    if (input[key] !== undefined) result[key] = bool(input[key], `${path}.${key}`)
  }
  if (input.valuePosition !== undefined) {
    if (input.valuePosition !== 'inline' && input.valuePosition !== 'new-line') invalid(`${path}.valuePosition`)
    result.valuePosition = input.valuePosition
  }
  return result
}

function field(value: unknown, path: string): FieldDefinition {
  const input = record(value, path)
  const result: FieldDefinition = {
    id: id(input.id, `${path}.id`),
    label: text(input.label, `${path}.label`),
    required: bool(input.required, `${path}.required`),
  }
  if (input.inputType !== undefined) {
    if (input.inputType !== 'text' && input.inputType !== 'url') invalid(`${path}.inputType`)
    result.inputType = input.inputType
  }
  for (const key of ['placeholder', 'defaultValue'] as const) {
    if (input[key] !== undefined) result[key] = text(input[key], `${path}.${key}`, true)
  }
  return result
}

function block(value: unknown, path: string): BlockDefinition {
  const input = record(value, path)
  if (!kinds.includes(input.kind as BlockKind)) invalid(`${path}.kind`)
  const result: BlockDefinition = {
    id: id(input.id, `${path}.id`),
    title: text(input.title, `${path}.title`),
    kind: input.kind as BlockKind,
    required: bool(input.required, `${path}.required`),
  }
  if (input.removableInCopy !== undefined) result.removableInCopy = bool(input.removableInCopy, `${path}.removableInCopy`)
  if (input.protectedValues !== undefined) result.protectedValues = array(input.protectedValues, `${path}.protectedValues`).map((v, i) => text(v, `${path}.protectedValues[${i}]`, true))
  if (input.maxItems !== undefined) {
    if (typeof input.maxItems !== 'number' || !Number.isSafeInteger(input.maxItems) || input.maxItems < 0) invalid(`${path}.maxItems`)
    result.maxItems = input.maxItems
  }
  if (input.fields !== undefined) {
    result.fields = array(input.fields, `${path}.fields`).map((v, i) => field(v, `${path}.fields[${i}]`))
    unique(result.fields, `${path}.fields`)
  }
  if (input.formatting !== undefined) result.formatting = formatting(input.formatting, `${path}.formatting`)
  if (input.visibleWhenItemsIn !== undefined) result.visibleWhenItemsIn = id(input.visibleWhenItemsIn, `${path}.visibleWhenItemsIn`)
  if (input.removeTogetherWith !== undefined) {
    result.removeTogetherWith = array(input.removeTogetherWith, `${path}.removeTogetherWith`).map((v, i) => id(v, `${path}.removeTogetherWith[${i}]`))
    if (new Set(result.removeTogetherWith).size !== result.removeTogetherWith.length) invalid(`${path}.removeTogetherWith`)
  }
  return result
}

/** Valida e materializa uma cópia independente, com somente as propriedades do contrato. */
export function captureTemplateSnapshot(value: unknown, expectedId?: string): TemplateDefinition {
  const input = record(value, 'template')
  const result: TemplateDefinition = {
    id: id(input.id, 'template.id'),
    name: text(input.name, 'template.name'),
    description: text(input.description, 'template.description', true),
    blocks: array(input.blocks, 'template.blocks').map((v, i) => block(v, `template.blocks[${i}]`)),
  }
  if (expectedId !== undefined && result.id !== expectedId) invalid('template.id')
  if (input.headerName !== undefined) result.headerName = text(input.headerName, 'template.headerName')
  unique(result.blocks, 'template.blocks')
  const byId = new Map(result.blocks.map(item => [item.id, item]))
  const checked = new Set<string>()
  const visiting = new Set<string>()
  function checkRemoval(item: BlockDefinition) {
    if (visiting.has(item.id)) invalid(`template.blocks.${item.id}.removeTogetherWith`)
    if (checked.has(item.id)) return
    visiting.add(item.id)
    if (item.removeTogetherWith?.length && (!item.removableInCopy || item.required)) invalid(`template.blocks.${item.id}.removeTogetherWith`)
    for (const targetId of item.removeTogetherWith ?? []) {
      const target = byId.get(targetId)
      if (!target || target.required) invalid(`template.blocks.${item.id}.removeTogetherWith`)
      checkRemoval(target)
    }
    visiting.delete(item.id)
    checked.add(item.id)
  }
  for (const item of result.blocks) {
    checkRemoval(item)
    const visited = new Set([item.id])
    let next = item.visibleWhenItemsIn
    while (next !== undefined) {
      const target = byId.get(next)
      if (!target || (target.kind !== 'hymn-group' && target.kind !== 'announcements') || visited.has(next)) invalid(`template.blocks.${item.id}.visibleWhenItemsIn`)
      visited.add(next)
      next = target.visibleWhenItemsIn
    }
  }
  return result
}

// Referência imutável por convenção: definições oficiais do commit c745a2a (schema 2).
// Não atualizar este literal ao alterar os modelos atuais; ele é a referência dos dados legados.
const legacyOfficialTemplates = {
  "saturday": {
    "id": "saturday",
    "name": "Culto de sábado",
    "headerName": "Culto de Sábado",
    "description": "Escola Sabatina e culto divino.",
    "blocks": [
      {
        "id": "pre-moments-1",
        "title": "Momentos Prévios 1",
        "kind": "fixed",
        "required": true,
        "visibleWhenItemsIn": "congregational-hymns-sabbath-school"
      },
      {
        "id": "congregational-hymns-sabbath-school",
        "title": "Hinos Congregacionais (E.S.)",
        "kind": "hymn-group",
        "required": false,
        "maxItems": 3,
        "formatting": {
          "hideWhenEmpty": true
        },
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "opening-hymn-sabbath-school",
        "title": "Hino Inicial (E.S.)",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "opening-prayer",
        "title": "Oração Inicial",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "world-mission-report",
        "title": "Informativo Mundial das Missões",
        "kind": "text",
        "required": true,
        "formatting": {
          "valuePosition": "new-line",
          "valuePrefix": "Link: "
        },
        "fields": [
          {
            "id": "value",
            "label": "Informativo Mundial das Missões",
            "required": true
          }
        ]
      },
      {
        "id": "musical-message-1",
        "title": "Mensagem Musical",
        "kind": "music-message",
        "required": true,
        "formatting": {
          "emptyValue": "Indefinido",
          "linkMarker": "",
          "linkPrefix": "Link: "
        },
        "fields": [
          {
            "id": "song",
            "label": "Nome da Música",
            "required": false
          },
          {
            "id": "responsible",
            "label": "Cantor, compositor, grupo ou artista",
            "required": false
          },
          {
            "id": "link",
            "label": "Link",
            "required": false
          }
        ]
      },
      {
        "id": "lesson-study",
        "title": "Estudo da Lição",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "closing-hymn-sabbath-school",
        "title": "Hino Final (E.S.)",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "announcements",
        "title": "Anúncios",
        "kind": "announcements",
        "required": true,
        "maxItems": 10,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Anúncio",
            "required": false
          },
          {
            "id": "type",
            "label": "Tipo de apresentação",
            "required": false,
            "defaultValue": "Indefinido"
          }
        ]
      },
      {
        "id": "pre-moments-2",
        "title": "Momentos Prévios 2",
        "kind": "fixed",
        "required": false,
        "visibleWhenItemsIn": "congregational-hymns-worship",
        "removableInCopy": true
      },
      {
        "id": "congregational-hymns-worship",
        "title": "Hinos Congregacionais (Culto)",
        "kind": "hymn-group",
        "required": false,
        "maxItems": 3,
        "formatting": {
          "hideWhenEmpty": true
        },
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "opening-hymn-worship",
        "title": "Hino Inicial (Culto)",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "intercessory-prayer",
        "title": "Oração Intercessora",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "prove-and-see",
        "title": "Provai e Vede",
        "kind": "text",
        "required": true,
        "formatting": {
          "valuePosition": "new-line",
          "valuePrefix": "Link: "
        },
        "fields": [
          {
            "id": "value",
            "label": "Provai e Vede",
            "required": true
          }
        ]
      },
      {
        "id": "tithes-and-offerings",
        "title": "Dízimos e Ofertas (Recolhimento)",
        "kind": "fixed",
        "required": true,
        "protectedValues": [
          "Quero Ofertar"
        ]
      },
      {
        "id": "musical-message-2",
        "title": "Mensagem Musical",
        "kind": "music-message",
        "required": true,
        "formatting": {
          "emptyValue": "Indefinido",
          "linkMarker": "",
          "linkPrefix": "Link: "
        },
        "fields": [
          {
            "id": "song",
            "label": "Nome da Música",
            "required": false
          },
          {
            "id": "responsible",
            "label": "Cantor, compositor, grupo ou artista",
            "required": false
          },
          {
            "id": "link",
            "label": "Link",
            "required": false
          }
        ]
      },
      {
        "id": "sermon",
        "title": "Sermão",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "closing-hymn-worship",
        "title": "Hino Final (Culto)",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "closing-prayer",
        "title": "Oração Final",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "exit-music",
        "title": "Música de Saída",
        "kind": "fixed",
        "required": true,
        "protectedValues": [
          "Permaneça Em Mim"
        ]
      },
      {
        "id": "conductor",
        "title": "Regência",
        "kind": "text",
        "required": true,
        "formatting": {
          "marker": "",
          "emptyValue": "Indefinido"
        },
        "fields": [
          {
            "id": "value",
            "label": "Regência",
            "required": true,
            "defaultValue": "Indefinido"
          }
        ]
      },
      {
        "id": "singer-of-the-day",
        "title": "Cantor(a) do Dia",
        "kind": "text",
        "required": true,
        "formatting": {
          "marker": "",
          "emptyValue": "Indefinido"
        },
        "fields": [
          {
            "id": "value",
            "label": "Cantor(a) do Dia",
            "required": true,
            "defaultValue": "Indefinido"
          }
        ]
      }
    ]
  },
  "sunday": {
    "id": "sunday",
    "name": "Culto de domingo",
    "headerName": "Culto de Domingo",
    "description": "Estrutura da programação de domingo.",
    "blocks": [
      {
        "id": "pre-moments",
        "title": "Momentos Prévios",
        "kind": "fixed",
        "required": true,
        "visibleWhenItemsIn": "congregational-hymns"
      },
      {
        "id": "congregational-hymns",
        "title": "Hinos Congregacionais",
        "kind": "hymn-group",
        "required": false,
        "maxItems": 3,
        "formatting": {
          "hideWhenEmpty": true
        },
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "opening-hymn",
        "title": "Hino Inicial",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "opening-intercessory-prayer",
        "title": "Oração Inicial Intercessora",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "last-year-prove-and-see",
        "title": "Provai e Vede (Ano Passado)",
        "kind": "text",
        "required": true,
        "formatting": {
          "valuePosition": "new-line",
          "valuePrefix": "Link: "
        },
        "fields": [
          {
            "id": "value",
            "label": "Provai e Vede (Ano Passado)",
            "required": true
          }
        ]
      },
      {
        "id": "tithes-and-offerings",
        "title": "Dízimos e Ofertas (Recolhimento)",
        "kind": "fixed",
        "required": true,
        "protectedValues": [
          "Quero Ofertar"
        ]
      },
      {
        "id": "musical-message",
        "title": "Mensagem Musical",
        "kind": "music-message",
        "required": true,
        "formatting": {
          "emptyValue": "Indefinido",
          "linkMarker": "• ",
          "linkPrefix": "Link: "
        },
        "fields": [
          {
            "id": "song",
            "label": "Nome da Música",
            "required": false
          },
          {
            "id": "responsible",
            "label": "Cantor, compositor, grupo ou artista",
            "required": false
          },
          {
            "id": "link",
            "label": "Link",
            "required": false
          }
        ]
      },
      {
        "id": "sermon",
        "title": "Sermão",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "closing-hymn",
        "title": "Hino Final",
        "kind": "hymn",
        "required": true,
        "fields": [
          {
            "id": "name",
            "label": "Nome do Hino/Música",
            "required": false
          },
          {
            "id": "number",
            "label": "Nº no NHA/Nome da Coletânea",
            "required": false
          }
        ]
      },
      {
        "id": "closing-prayer",
        "title": "Oração Final",
        "kind": "fixed",
        "required": true,
        "formatting": {
          "punctuation": ""
        }
      },
      {
        "id": "exit-music",
        "title": "Música de Saída",
        "kind": "fixed",
        "required": true,
        "protectedValues": [
          "Permaneça Em Mim"
        ]
      },
      {
        "id": "conductor",
        "title": "Regência",
        "kind": "text",
        "required": true,
        "formatting": {
          "marker": "",
          "emptyValue": "Indefinido"
        },
        "fields": [
          {
            "id": "value",
            "label": "Regência",
            "required": true,
            "defaultValue": "Indefinido"
          }
        ]
      },
      {
        "id": "singer-of-the-day",
        "title": "Cantor(a) do Dia",
        "kind": "text",
        "required": true,
        "formatting": {
          "marker": "",
          "emptyValue": "Indefinido"
        },
        "fields": [
          {
            "id": "value",
            "label": "Cantor(a) do Dia",
            "required": true,
            "defaultValue": "Indefinido"
          }
        ]
      }
    ]
  }
}

export function legacyOfficialSnapshot(templateId: string): TemplateDefinition | null {
  if (templateId !== 'saturday' && templateId !== 'sunday') return null
  return captureTemplateSnapshot(legacyOfficialTemplates[templateId], templateId)
}

/** Ausência em dados legados oficiais é resolvida pela referência congelada.
 * Personalizados legados sem definição comprovável permanecem explicitamente não resolvidos.
 */
export function resolveTemplateSnapshot(content: VisualContent): TemplateDefinition | null {
  if (content.templateSnapshot === undefined) return legacyOfficialSnapshot(content.templateId)
  if (content.templateSnapshot === null) return null
  return captureTemplateSnapshot(content.templateSnapshot, content.templateId)
}

export function normalizeVisualSnapshot(content: VisualContent, allowUnresolved = false): VisualContent {
  if (!allowUnresolved && content.templateSnapshot === undefined) {
    throw new Error('Snapshot obrigatório para novas gravações visuais.')
  }
  const snapshot = resolveTemplateSnapshot(content)
  if (!snapshot && (!allowUnresolved || content.templateId === 'saturday' || content.templateId === 'sunday')) {
    throw new Error(`Modelo histórico não resolvido: ${content.templateId}.`)
  }
  const fragments: unknown = content.freeTextBlocks
  if (fragments !== undefined && (!Array.isArray(fragments) || Array.from(fragments).some(value => typeof value !== 'string'))) {
    throw new Error('Blocos de texto livre inválidos.')
  }
  return { ...content, templateSnapshot: snapshot, freeTextBlocks: fragments === undefined ? [] : Array.from(fragments as string[]) }
}
