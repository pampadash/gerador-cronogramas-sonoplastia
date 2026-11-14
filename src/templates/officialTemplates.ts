
import type { BlockDefinition, BlockFormatting, FieldDefinition, TemplateDefinition } from './templateDefinition.ts'

export type { BlockKind, FieldDefinition } from './templateDefinition.ts'
export type TemplateId = 'saturday' | 'sunday'
export type OfficialBlock = BlockDefinition
export type OfficialTemplate = TemplateDefinition<TemplateId>

const hymnFields: FieldDefinition[] = [
  {
    id: 'name',
    label: 'Nome do Hino/Música',
    required: false,
  },
  {
    id: 'number',
    label: 'Nº no NHA/Nome da Coletânea',
    required: false,
  },
]

const musicMessageFields: FieldDefinition[] = [
  {
    id: 'song',
    label: 'Nome da Música',
    required: false,
  },
  {
    id: 'responsible',
    label: 'Cantor, compositor, grupo ou artista',
    required: false,
  },
  {
    id: 'link',
    label: 'Link',
    required: false,
  },
]

function fixedBlock(
  id: string,
  title: string,
  protectedValues?: string[],
  formatting?: BlockFormatting,
): OfficialBlock {
  return {
    id,
    title,
    kind: 'fixed',
    required: true,
    protectedValues,
    formatting,
  }
}

function headingBlock(id: string, title: string): OfficialBlock {
  return fixedBlock(id, title, undefined, { punctuation: '' })
}

function momentBlock(id: string, title: string, groupId: string): OfficialBlock {
  return { ...fixedBlock(id, title), visibleWhenItemsIn: groupId }
}

function textBlock(
  id: string,
  title: string,
  required = true,
  formatting?: BlockFormatting,
): OfficialBlock {
  return {
    id,
    title,
    kind: 'text',
    required,
    formatting,
    fields: [
      {
        id: 'value',
        label: title,
        required,
      },
    ],
  }
}

function videoBlock(id: string, title: string): OfficialBlock {
  const block = textBlock(id, title, true, { valuePosition: 'new-line', valuePrefix: 'Link: ' })
  return { ...block, fields: block.fields?.map(field => ({ ...field, inputType: 'url' })) }
}

function responsibleBlock(id: string, title: string): OfficialBlock {
  return textBlock(id, title, true, { marker: '', emptyValue: 'Indefinido' })
}

function hymnBlock(id: string, title: string): OfficialBlock {
  return {
    id,
    title,
    kind: 'hymn',
    required: true,
    formatting: { itemSeparator: ' - ' },
    fields: hymnFields,
  }
}

function hymnGroup(id: string, title: string): OfficialBlock {
  return {
    id,
    title,
    kind: 'hymn-group',
    required: false,
    maxItems: 3,
    formatting: { hideWhenEmpty: true, itemSeparator: ' - ' },
    fields: hymnFields,
  }
}

function musicMessageBlock(
  id: string,
  title: string,
  linkMarker = '',
): OfficialBlock {
  return {
    id,
    title,
    kind: 'music-message',
    required: true,
    formatting: { emptyValue: 'Indefinido', linkMarker, linkPrefix: '' },
    fields: musicMessageFields,
  }
}

const saturdayBlocks: OfficialBlock[] = [
  momentBlock('pre-moments-1', 'Momentos Prévios 1', 'congregational-hymns-sabbath-school'),

  hymnGroup('congregational-hymns-sabbath-school', 'Hinos Congregacionais (E.S.)'),

  hymnBlock('opening-hymn-sabbath-school', 'Hino Inicial (E.S.)'),

  headingBlock('opening-prayer', 'Oração Inicial'),

  videoBlock('world-mission-report', 'Informativo Mundial das Missões'),

  musicMessageBlock('musical-message-1', 'Mensagem Musical'),

  headingBlock('lesson-study', 'Estudo da Lição'),

  hymnBlock('closing-hymn-sabbath-school', 'Hino Final (E.S.)'),

  {
    id: 'announcements',
    title: 'Anúncios',
    kind: 'announcements',
    required: true,
    maxItems: 10,
    fields: [
      {
        id: 'name',
        label: 'Nome do Anúncio',
        required: false,
      },
      {
        id: 'type',
        label: 'Tipo de apresentação',
        required: false,
        defaultValue: 'Indefinido',
      },
    ],
  },

  {
    ...momentBlock('pre-moments-2', 'Momentos Prévios 2', 'congregational-hymns-worship'),
    required: false,
    removableInCopy: true,
    removeTogetherWith: ['congregational-hymns-worship'],
  },

  hymnGroup('congregational-hymns-worship', 'Hinos Congregacionais (Culto)'),

  hymnBlock('opening-hymn-worship', 'Hino Inicial (Culto)'),

  headingBlock('intercessory-prayer', 'Oração Intercessora'),

  videoBlock('prove-and-see', 'Provai e Vede'),

  fixedBlock(
    'tithes-and-offerings',
    'Dízimos e Ofertas (Recolhimento)',
    ['Quero Ofertar'],
  ),

  musicMessageBlock('musical-message-2', 'Mensagem Musical'),

  headingBlock('sermon', 'Sermão'),

  hymnBlock('closing-hymn-worship', 'Hino Final (Culto)'),

  headingBlock('closing-prayer', 'Oração Final'),

  fixedBlock(
    'exit-music',
    'Música de Saída',
    ['Permaneça Em Mim'],
  ),

  {
    ...responsibleBlock('conductor', 'Regência'),
    fields: [
      {
        id: 'value',
        label: 'Regência',
        required: true,
        defaultValue: 'Indefinido',
      },
    ],
  },

  {
    ...responsibleBlock('singer-of-the-day', 'Cantor(a) do Dia'),
    fields: [
      {
        id: 'value',
        label: 'Cantor(a) do Dia',
        required: true,
        defaultValue: 'Indefinido',
      },
    ],
  },
]

const sundayBlocks: OfficialBlock[] = [
  momentBlock('pre-moments', 'Momentos Prévios', 'congregational-hymns'),

  hymnGroup('congregational-hymns', 'Hinos Congregacionais'),

  hymnBlock('opening-hymn', 'Hino Inicial'),

  headingBlock('opening-intercessory-prayer', 'Oração Inicial Intercessora'),

  videoBlock('last-year-prove-and-see', 'Provai e Vede (Ano Passado)'),

  fixedBlock(
    'tithes-and-offerings',
    'Dízimos e Ofertas (Recolhimento)',
    ['Quero Ofertar'],
  ),

  musicMessageBlock('musical-message', 'Mensagem Musical', '• '),

  headingBlock('sermon', 'Sermão'),

  hymnBlock('closing-hymn', 'Hino Final'),

  headingBlock('closing-prayer', 'Oração Final'),

  fixedBlock(
    'exit-music',
    'Música de Saída',
    ['Permaneça Em Mim'],
  ),

  {
    ...responsibleBlock('conductor', 'Regência'),
    fields: [
      {
        id: 'value',
        label: 'Regência',
        required: true,
        defaultValue: 'Indefinido',
      },
    ],
  },

  {
    ...responsibleBlock('singer-of-the-day', 'Cantor(a) do Dia'),
    fields: [
      {
        id: 'value',
        label: 'Cantor(a) do Dia',
        required: true,
        defaultValue: 'Indefinido',
      },
    ],
  },
]

export const officialTemplates: Record<TemplateId, OfficialTemplate> = {
  saturday: {
    id: 'saturday',
    name: 'Culto de sábado',
    headerName: 'Culto de Sábado',
    description: 'Escola Sabatina e culto divino.',
    blocks: saturdayBlocks,
  },
  sunday: {
    id: 'sunday',
    name: 'Culto de domingo',
    headerName: 'Culto de Domingo',
    description: 'Estrutura da programação de domingo.',
    blocks: sundayBlocks,
  },
}

/** Resolve somente modelos oficiais; nunca usa propriedades herdadas de objetos. */
export function getOfficialTemplate(id: string): OfficialTemplate | null {
  return id === 'saturday' || id === 'sunday' ? officialTemplates[id] : null
}
