
export type TemplateId = 'saturday' | 'sunday'

export type BlockKind =
  | 'fixed'
  | 'text'
  | 'hymn'
  | 'hymn-group'
  | 'music-message'
  | 'announcements'

export type FieldDefinition = {
  id: string
  label: string
  required: boolean
  placeholder?: string
  defaultValue?: string
}

export type OfficialBlock = {
  id: string
  title: string
  kind: BlockKind
  required: boolean
  removableInCopy?: boolean
  protectedValues?: string[]
  maxItems?: number
  fields?: FieldDefinition[]
}

export type OfficialTemplate = {
  id: TemplateId
  name: string
  description: string
  blocks: OfficialBlock[]
}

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
): OfficialBlock {
  return {
    id,
    title,
    kind: 'fixed',
    required: true,
    protectedValues,
  }
}

function textBlock(
  id: string,
  title: string,
  required = true,
): OfficialBlock {
  return {
    id,
    title,
    kind: 'text',
    required,
    fields: [
      {
        id: 'value',
        label: title,
        required,
      },
    ],
  }
}

function hymnBlock(id: string, title: string): OfficialBlock {
  return {
    id,
    title,
    kind: 'hymn',
    required: true,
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
    fields: hymnFields,
  }
}

function musicMessageBlock(
  id: string,
  title: string,
): OfficialBlock {
  return {
    id,
    title,
    kind: 'music-message',
    required: true,
    fields: musicMessageFields,
  }
}

const saturdayBlocks: OfficialBlock[] = [
  fixedBlock('pre-moments-1', 'Momentos Prévios 1'),

  hymnGroup('congregational-hymns-sabbath-school', 'Hinos Congregacionais (E.S.)'),

  hymnBlock('opening-hymn-sabbath-school', 'Hino Inicial (E.S.)'),

  fixedBlock('opening-prayer', 'Oração Inicial'),

  textBlock('world-mission-report', 'Informativo Mundial das Missões'),

  musicMessageBlock('musical-message-1', 'Mensagem Musical'),

  fixedBlock('lesson-study', 'Estudo da Lição'),

  hymnBlock('closing-hymn-sabbath-school', 'Hino Final (E.S.)'),

  {
    id: 'announcements',
    title: 'Anúncios',
    kind: 'announcements',
    required: true,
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
    ...fixedBlock('pre-moments-2', 'Momentos Prévios 2'),
    required: false,
    removableInCopy: true,
  },

  hymnGroup('congregational-hymns-worship', 'Hinos Congregacionais (Culto)'),

  hymnBlock('opening-hymn-worship', 'Hino Inicial (Culto)'),

  fixedBlock('intercessory-prayer', 'Oração Intercessora'),

  textBlock('prove-and-see', 'Provai e Vede'),

  fixedBlock(
    'tithes-and-offerings',
    'Dízimos e Ofertas (Recolhimento)',
    ['Quero Ofertar'],
  ),

  musicMessageBlock('musical-message-2', 'Mensagem Musical'),

  fixedBlock('sermon', 'Sermão'),

  hymnBlock('closing-hymn-worship', 'Hino Final (Culto)'),

  fixedBlock('closing-prayer', 'Oração Final'),

  fixedBlock(
    'exit-music',
    'Música de Saída',
    ['Permaneça Em Mim'],
  ),

  {
    ...textBlock('conductor', 'Regência'),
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
    ...textBlock('singer-of-the-day', 'Cantor(a) do Dia'),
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
  fixedBlock('pre-moments', 'Momentos Prévios'),

  hymnGroup('congregational-hymns', 'Hinos Congregacionais'),

  hymnBlock('opening-hymn', 'Hino Inicial'),

  fixedBlock('opening-intercessory-prayer', 'Oração Inicial Intercessora'),

  textBlock('last-year-prove-and-see', 'Provai e Vede (Ano Passado)'),

  fixedBlock(
    'tithes-and-offerings',
    'Dízimos e Ofertas (Recolhimento)',
    ['Quero Ofertar'],
  ),

  musicMessageBlock('musical-message', 'Mensagem Musical'),

  fixedBlock('sermon', 'Sermão'),

  hymnBlock('closing-hymn', 'Hino Final'),

  fixedBlock('closing-prayer', 'Oração Final'),

  fixedBlock(
    'exit-music',
    'Música de Saída',
    ['Permaneça Em Mim'],
  ),

  {
    ...textBlock('conductor', 'Regência'),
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
    ...textBlock('singer-of-the-day', 'Cantor(a) do Dia'),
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
    description: 'Escola Sabatina e culto divino.',
    blocks: saturdayBlocks,
  },
  sunday: {
    id: 'sunday',
    name: 'Culto de domingo',
    description: 'Estrutura da programação de domingo.',
    blocks: sundayBlocks,
  },
}
