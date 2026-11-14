import assert from 'node:assert/strict'
import test from 'node:test'
import { formatWhatsAppSchedule } from '../../src/formatter/whatsappFormatter.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import type { TemplateDefinition } from '../../src/templates/templateDefinition.ts'
import { captureTemplateSnapshot, legacyOfficialSnapshot } from '../../src/templates/templateSnapshot.ts'

test('formata o cabeçalho de sábado e normaliza a data ISO', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '2026-10-24',
  })
  assert.ok(result.startsWith('```Culto de Sábado (24/10/2026)```'))
})

test('formata o cabeçalho de domingo com data brasileira', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
  })
  assert.ok(result.startsWith('```Culto de Domingo (25/10/2026)```'))
})

test('rejeita datas impossíveis e formatos desconhecidos', () => {
  assert.throws(
    () => formatWhatsAppSchedule({ template: officialTemplates.saturday, date: '2026-02-30' }),
    /Data inválida/,
  )
  assert.throws(
    () => formatWhatsAppSchedule({ template: officialTemplates.saturday, date: '24-10-2026' }),
    /Data inválida/,
  )
})

test('preserva valores fixos protegidos e títulos estruturais', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '24/10/2026',
  })
  assert.ok(result.includes('*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar'))
  assert.ok(result.includes('*● Música de Saída:* Permaneça Em Mim'))
  assert.ok(result.includes('*● Sermão*'))
  assert.ok(result.includes('*● Oração Inicial*'))
})

test('formata hino com campos vazios usando indefinido', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
    values: {
      'opening-hymn': { name: '', number: '' },
      'closing-hymn': { name: 'Hino Final', number: '15' },
    },
  })
  assert.ok(result.includes('*● Hino Inicial:* indefinido'))
  assert.ok(result.includes('*● Hino Final:* Hino Final - 15'))
})

test('omite grupos de hinos congregacionais vazios e seus momentos prévios', () => {
  const saturday = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '24/10/2026',
  })
  assert.ok(!saturday.includes('Hinos Congregacionais (E.S.)'))
  assert.ok(!saturday.includes('Momentos Prévios 1'))
  assert.ok(!saturday.includes('Hinos Congregacionais (Culto)'))
  assert.ok(!saturday.includes('Momentos Prévios 2'))

  const sunday = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
  })
  assert.ok(!sunday.includes('Hinos Congregacionais'))
  assert.ok(!sunday.includes('*● Momentos Prévios:*'))
})

test('limita os hinos congregacionais a três e numera-os na saída', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
    values: {
      'congregational-hymns': {
        items: [
          { name: 'Primeiro', number: '1' },
          { name: 'Segundo', number: '2' },
          { name: 'Terceiro', number: '3' },
          { name: 'Quarto', number: '4' },
        ],
      },
    },
  })
  assert.ok(result.includes('*• Hino 1:* Primeiro - 1'))
  assert.ok(result.includes('*• Hino 3:* Terceiro - 3'))
  assert.ok(!result.includes('Quarto'))
  assert.ok(result.includes('*● Momentos Prévios:*'))
})

test('omite campos musicais vazios e posiciona o link conforme o dia', () => {
  const saturday = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '24/10/2026',
    values: {
      'musical-message-1': { song: 'Canção', responsible: '', link: 'https://example.com/audio' },
    },
  })
  assert.ok(saturday.includes('*● Mensagem Musical:* Canção\n\nhttps://example.com/audio'))

  const sunday = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
    values: {
      'musical-message': { song: '', responsible: 'Grupo', link: 'https://example.com/audio' },
    },
  })
  assert.ok(sunday.includes('*● Mensagem Musical:* Grupo\n\n• https://example.com/audio'))
})

test('usa Indefinido para mensagem musical totalmente vazia e responsáveis vazios', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
  })
  assert.ok(result.includes('*● Mensagem Musical:* Indefinido'))
  assert.ok(result.includes('*Regência:* Indefinido'))
  assert.ok(result.includes('*Cantor(a) do Dia:* Indefinido'))
})

test('mantém a seção de anúncios e limita a dez itens', () => {
  const items = Array.from({ length: 12 }, (_, index) => ({
    name: `Anúncio ${index + 1}`,
    type: 'Imagem',
  }))
  const result = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '24/10/2026',
    values: { announcements: { items } },
  })
  assert.ok(result.includes('*● Anúncios:*\n\n• Anúncio 1 - Imagem'))
  assert.ok(result.includes('• Anúncio 10 - Imagem'))
  assert.ok(!result.includes('Anúncio 11'))
  assert.ok(!result.includes('Anúncio 12'))
})

test('gera marcador padrão quando não há anúncios', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.saturday,
    date: '24/10/2026',
  })
  assert.ok(result.includes('*● Anúncios:*\n\n• indefinido'))
})

test('não produz linhas vazias no início ou no fim', () => {
  const result = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
  })
  assert.equal(result, result.trim())
  assert.ok(!result.startsWith('\n'))
  assert.ok(!result.endsWith('\n'))
})

test('formata modelos personalizados sem depender dos modelos oficiais', () => {
  const result = formatWhatsAppSchedule({
    template: {
      id: 'custom',
      name: 'Programação Especial',
      blocks: [],
    },
    date: '2026-11-07',
  })

  assert.ok(
    result.startsWith('```Programação Especial (07/11/2026)```'),
  )
})

test('formata uma definição compartilhada com blocos e ID personalizados', () => {
  const template: TemplateDefinition = {
    id: 'custom-example',
    name: 'Programação Especial',
    description: 'Modelo de teste',
    blocks: [
      { id: 'welcome', title: 'Boas-vindas', kind: 'fixed', required: true },
      { id: 'speaker', title: 'Responsável', kind: 'text', required: true, fields: [
        { id: 'value', label: 'Responsável', required: true },
      ] },
      { id: 'song', title: 'Hino Especial', kind: 'hymn', required: true },
    ],
  }
  assert.equal(formatWhatsAppSchedule({
    template,
    date: '2026-11-07',
    values: { speaker: { value: 'Pessoa de teste' }, song: { name: 'Hino de teste', number: '15' } },
  }), [
    '```Programação Especial (07/11/2026)```',
    '*● Boas-vindas:*',
    '*● Responsável:* Pessoa de teste',
    '*● Hino Especial:* Hino de teste  - 15',
  ].join('\n\n'))
})

test('preserva integralmente a saída padrão do modelo de sábado', () => {
  assert.equal(formatWhatsAppSchedule({ template: officialTemplates.saturday, date: '2026-11-07' }), [
    '```Culto de Sábado (07/11/2026)```',
    '*● Hino Inicial (E.S.):* indefinido',
    '*● Oração Inicial*',
    '*● Informativo Mundial das Missões:*\nLink: indefinido',
    '*● Mensagem Musical:* Indefinido',
    '*● Estudo da Lição*',
    '*● Hino Final (E.S.):* indefinido',
    '*● Anúncios:*\n\n• indefinido',
    '*● Hino Inicial (Culto):* indefinido',
    '*● Oração Intercessora*',
    '*● Provai e Vede:*\nLink: indefinido',
    '*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar',
    '*● Mensagem Musical:* Indefinido',
    '*● Sermão*',
    '*● Hino Final (Culto):* indefinido',
    '*● Oração Final*',
    '*● Música de Saída:* Permaneça Em Mim',
    '*Regência:* Indefinido',
    '*Cantor(a) do Dia:* Indefinido',
  ].join('\n\n'))
})

test('preserva integralmente a saída padrão do modelo de domingo', () => {
  assert.equal(formatWhatsAppSchedule({ template: officialTemplates.sunday, date: '2026-11-08' }), [
    '```Culto de Domingo (08/11/2026)```',
    '*● Hino Inicial:* indefinido',
    '*● Oração Inicial Intercessora*',
    '*● Provai e Vede (Ano Passado):*\nLink: indefinido',
    '*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar',
    '*● Mensagem Musical:* Indefinido',
    '*● Sermão*',
    '*● Hino Final:* indefinido',
    '*● Oração Final*',
    '*● Música de Saída:* Permaneça Em Mim',
    '*Regência:* Indefinido',
    '*Cantor(a) do Dia:* Indefinido',
  ].join('\n\n'))
})

function filledOfficialValues(template: TemplateDefinition): NonNullable<Parameters<typeof formatWhatsAppSchedule>[0]['values']> {
  const values: NonNullable<Parameters<typeof formatWhatsAppSchedule>[0]['values']> = {}
  for (const block of template.blocks) {
    switch (block.kind) {
      case 'fixed': values[block.id] = 'ignorado'; break
      case 'text': values[block.id] = { value: block.id.includes('report') || block.id.includes('prove-and-see') ? 'https://example.com/video' : 'Pessoa de teste' }; break
      case 'hymn': values[block.id] = { name: 'Hino de teste', number: '15' }; break
      case 'hymn-group': values[block.id] = { items: [{ name: 'Primeiro', number: '1' }, { name: 'Segundo', number: '' }, { name: '', number: '3' }, { name: 'Quarto', number: '4' }] }; break
      case 'music-message': values[block.id] = { song: 'Canção', responsible: 'Grupo', link: 'https://example.com/audio' }; break
      case 'announcements': values[block.id] = { items: [{ name: 'Aviso', type: 'Imagem' }, { name: '', type: '' }] }; break
    }
  }
  return values
}

// Saídas de referência capturadas antes da refatoração, no commit bbc7f0c.
test('preserva integralmente a saída histórica preenchida de sábado e a remoção opcional legada', () => {
  const legacy = legacyOfficialSnapshot('saturday')!
  assert.equal(formatWhatsAppSchedule({ template: legacy, date: '2026-11-07', values: filledOfficialValues(legacy), removedBlockIds: ['pre-moments-2'] }), [
    '```Culto de Sábado (07/11/2026)```',
    '*● Momentos Prévios 1:*',
    '*● Hinos Congregacionais (E.S.):*',
    '*• Hino 1:* Primeiro  - 1\n*• Hino 2:* Segundo  - indefinido\n*• Hino 3:* indefinido  - 3',
    '*● Hino Inicial (E.S.):* Hino de teste  - 15',
    '*● Oração Inicial*',
    '*● Informativo Mundial das Missões:*\nLink: https://example.com/video',
    '*● Mensagem Musical:* Canção - Grupo',
    'Link: https://example.com/audio',
    '*● Estudo da Lição*',
    '*● Hino Final (E.S.):* Hino de teste  - 15',
    '*● Anúncios:*',
    '• Aviso - Imagem\n• indefinido - Indefinido',
    '*● Hinos Congregacionais (Culto):*',
    '*• Hino 1:* Primeiro  - 1\n*• Hino 2:* Segundo  - indefinido\n*• Hino 3:* indefinido  - 3',
    '*● Hino Inicial (Culto):* Hino de teste  - 15',
    '*● Oração Intercessora*',
    '*● Provai e Vede:*\nLink: https://example.com/video',
    '*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar',
    '*● Mensagem Musical:* Canção - Grupo',
    'Link: https://example.com/audio',
    '*● Sermão*',
    '*● Hino Final (Culto):* Hino de teste  - 15',
    '*● Oração Final*',
    '*● Música de Saída:* Permaneça Em Mim',
    '*Regência:* Pessoa de teste',
    '*Cantor(a) do Dia:* Pessoa de teste',
  ].join('\n\n'))
})

test('preserva integralmente a saída preenchida de domingo', () => {
  assert.equal(formatWhatsAppSchedule({ template: officialTemplates.sunday, date: '2026-11-08', values: filledOfficialValues(officialTemplates.sunday) }), [
    '```Culto de Domingo (08/11/2026)```',
    '*● Momentos Prévios:*',
    '*● Hinos Congregacionais:*',
    '*• Hino 1:* Primeiro - 1\n*• Hino 2:* Segundo - indefinido\n*• Hino 3:* indefinido - 3',
    '*● Hino Inicial:* Hino de teste - 15',
    '*● Oração Inicial Intercessora*',
    '*● Provai e Vede (Ano Passado):*\nLink: https://example.com/video',
    '*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar',
    '*● Mensagem Musical:* Canção - Grupo',
    '• https://example.com/audio',
    '*● Sermão*',
    '*● Hino Final:* Hino de teste - 15',
    '*● Oração Final*',
    '*● Música de Saída:* Permaneça Em Mim',
    '*Regência:* Pessoa de teste',
    '*Cantor(a) do Dia:* Pessoa de teste',
  ].join('\n\n'))
})

test('interpreta marcador, pontuação, posição, prefixo, cabeçalho e campo vazio declarativos', () => {
  const template: TemplateDefinition = { id: 'custom-format', name: 'Nome interno', headerName: 'Cabeçalho', description: '', blocks: [
    { id: 'a', title: 'Recepção', kind: 'text', required: true, formatting: { marker: '◆ ', punctuation: ' —', valuePosition: 'new-line', valuePrefix: 'Equipe: ', emptyValue: 'A definir' } },
    { id: 'b', title: 'Observação', kind: 'text', required: false, formatting: { marker: '', punctuation: '', boldLabel: false, hideWhenEmpty: true } },
    { id: 'c', title: 'Fixo', kind: 'fixed', required: true, protectedValues: ['Valor fixo'], formatting: { marker: '', punctuation: '=' } },
  ] }
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07', values: { b: '  ', c: 'ignorado' } }), [
    '```Cabeçalho (07/11/2026)```', '*◆ Recepção —*\nEquipe: A definir', '*Fixo=* Valor fixo',
  ].join('\n\n'))
  assert.ok(formatWhatsAppSchedule({ template, date: '2026-11-07', values: { a: 'Acolhimento', b: 'Presente' } }).includes('Observação Presente'))
})

test('não herda regras oficiais por ID ou título coincidente', () => {
  const template: TemplateDefinition = { id: 'custom-collision', name: 'Especial', description: '', blocks: [
    { id: 'sermon', title: 'Reflexão', kind: 'fixed', required: true },
    { id: 'world-mission-report', title: 'Informativo', kind: 'text', required: true },
    { id: 'conductor', title: 'Regência', kind: 'text', required: true },
    { id: 'pre-moments', title: 'Abertura', kind: 'fixed', required: true },
    { id: 'exit-music', title: 'Encerramento', kind: 'fixed', required: true },
    { id: 'musical-message', title: 'Interlúdio', kind: 'music-message', required: true },
    { id: 'announcements', title: 'Comunicados', kind: 'announcements', required: true },
  ] }
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07' }), [
    '```Especial (07/11/2026)```', '*● Reflexão:*', '*● Informativo:* indefinido', '*● Regência:* indefinido', '*● Abertura:*', '*● Encerramento:*', '*● Interlúdio:* Indefinido', '*● Comunicados:*\n\n• indefinido',
  ].join('\n\n'))
})

test('interpreta dependências e limites declarativos sem associação por ID oficial', () => {
  const template: TemplateDefinition = { id: 'custom-list', name: 'Lista', description: '', blocks: [
    { id: 'before', title: 'Preparação', kind: 'fixed', required: false, visibleWhenItemsIn: 'songs' },
    { id: 'songs', title: 'Músicas', kind: 'hymn-group', required: false, maxItems: 2, formatting: { itemLabel: 'Faixa', itemMarker: '→ ', itemSeparator: ' / ', emptyValue: '?', secondaryEmptyValue: 's/n' } },
    { id: 'news', title: 'Notícias', kind: 'announcements', required: false, maxItems: 1, formatting: { itemMarker: '+ ', itemSeparator: ' | ', hideWhenEmpty: true } },
  ] }
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07' }), '```Lista (07/11/2026)```')
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07', values: { songs: { items: [{ name: 'A' }, { number: '2' }, { name: 'C' }] }, news: { items: [{ name: 'D', type: 'Vídeo' }, { name: 'E' }] } } }), [
    '```Lista (07/11/2026)```', '*● Preparação:*', '*● Músicas:*\n\n*→ Faixa 1:* A / s/n\n*→ Faixa 2:* ? / 2', '*● Notícias:*\n\n+ D | Vídeo',
  ].join('\n\n'))
})

test('configura a mensagem musical e mantém link mesmo quando os outros campos estão vazios', () => {
  const template: TemplateDefinition = { id: 'custom-music', name: 'Especial', description: '', blocks: [
    { id: 'music', title: 'Interlúdio', kind: 'music-message', required: false, formatting: { hideWhenEmpty: true, itemSeparator: ' por ', linkPrefix: '', linkMarker: '→ ', emptyValue: 'Pendente' } },
  ] }
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07' }), '```Especial (07/11/2026)```')
  assert.ok(formatWhatsAppSchedule({ template, date: '2026-11-07', values: { music: { song: 'Música', responsible: 'Equipe' } } }).includes('*● Interlúdio:* Música por Equipe'))
  assert.ok(formatWhatsAppSchedule({ template, date: '2026-11-07', values: { music: { link: 'https://example.com/audio' } } }).includes('*● Interlúdio:* Pendente\n\n→ https://example.com/audio'))
})

test('mantém campos obrigatórios vazios e rejeita limite inválido', () => {
  const template: TemplateDefinition = { id: 'custom-required', name: 'Obrigatórios', description: '', blocks: [
    { id: 'a', title: 'Obrigatório', kind: 'text', required: true, formatting: { emptyValue: 'Pendente', hideWhenEmpty: true } },
    { id: 'b', title: 'Lista', kind: 'hymn-group', required: true, formatting: { emptyValue: 'Pendente', hideWhenEmpty: true } },
  ] }
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-07' }), '```Obrigatórios (07/11/2026)```\n\n*● Obrigatório:* Pendente\n\n*● Lista:*\n\n• Pendente')
  const invalid = structuredClone(template)
  invalid.blocks[1].maxItems = -1
  assert.throws(() => formatWhatsAppSchedule({ template: invalid, date: '2026-11-07' }), /Limite de itens inválido/)
})

test('não modifica definição, valores nem lista de blocos removidos', () => {
  const template = structuredClone(officialTemplates.saturday)
  const values = filledOfficialValues(template)
  const removedBlockIds = ['pre-moments-2']
  const before = structuredClone({ template, values, removedBlockIds })
  formatWhatsAppSchedule({ template, values, removedBlockIds, date: '2026-11-07' })
  assert.deepEqual({ template, values, removedBlockIds }, before)
})

test('preserva a saída histórica quando a definição original é alterada', () => {
  const current = structuredClone(officialTemplates.saturday)
  const snapshot = captureTemplateSnapshot(current)
  const values = filledOfficialValues(current)
  const original = formatWhatsAppSchedule({ template: snapshot, date: '2026-11-07', values })
  current.headerName = 'Novo cabeçalho'
  current.blocks[2].title = 'Novo hino'
  current.blocks[2].formatting = { marker: '◆ ' }
  assert.notEqual(formatWhatsAppSchedule({ template: current, date: '2026-11-07', values }), original)
  assert.equal(formatWhatsAppSchedule({ template: snapshot, date: '2026-11-07', values }), original)
  const legacyOutput = formatWhatsAppSchedule({ template: legacyOfficialSnapshot('saturday')!, date: '2026-11-07', values })
  assert.notEqual(legacyOutput, original)
  assert.ok(legacyOutput.includes('*● Hino Inicial (E.S.):* Hino de teste  - 15'))
  assert.ok(legacyOutput.includes('\n\nLink: https://example.com/audio'))
})

test('omite e restaura Momentos Prévios 2 e hinos do culto sem alterar valores ou histórico', () => {
  const template = captureTemplateSnapshot(officialTemplates.saturday)
  const values = filledOfficialValues(template)
  const before = structuredClone(values)
  const options = { template, date: '2026-11-07', values }
  const normal = formatWhatsAppSchedule(options)
  const removed = formatWhatsAppSchedule({ ...options, removedBlockIds: ['pre-moments-2'] })
  assert.ok(normal.includes('Momentos Prévios 2'))
  assert.ok(normal.includes('Hinos Congregacionais (Culto)'))
  assert.ok(!removed.includes('Momentos Prévios 2'))
  assert.ok(!removed.includes('Hinos Congregacionais (Culto)'))
  assert.ok(removed.includes('Hinos Congregacionais (E.S.)'))
  assert.equal(formatWhatsAppSchedule(options), normal)
  assert.deepEqual(values, before)
  const legacy = legacyOfficialSnapshot('saturday')!
  const historic = formatWhatsAppSchedule({ ...options, template: legacy })
  assert.notEqual(historic, normal)
  assert.ok(historic.includes('*• Hino 1:* Primeiro  - 1'))
  assert.ok(historic.includes('\n\nLink: https://example.com/audio'))
  assert.ok(formatWhatsAppSchedule({ ...options, template: legacy, removedBlockIds: ['pre-moments-2'] }).includes('Hinos Congregacionais (Culto)'))
})

test('anexa blocos de texto livre literalmente e mantém a saída legada sem fragmentos', () => {
  const template = officialTemplates.saturday
  const base = formatWhatsAppSchedule({ template, date: '2026-11-14' })
  const fragments = ['  nota\r\n★  ', 'segunda linha  \n']
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-14', freeTextBlocks: [] }), base)
  assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-14', freeTextBlocks: fragments }), `${base}\n\n${fragments.join('\n\n')}`)
})

test('aplica separador e links novos em todo o sábado sem alterar vídeos ou valores protegidos', () => {
  const template = officialTemplates.saturday
  const output = formatWhatsAppSchedule({ template, date: '2026-11-07', values: filledOfficialValues(template) })
  assert.equal(output, [
    '```Culto de Sábado (07/11/2026)```',
    '*● Momentos Prévios 1:*',
    '*● Hinos Congregacionais (E.S.):*',
    '*• Hino 1:* Primeiro - 1\n*• Hino 2:* Segundo - indefinido\n*• Hino 3:* indefinido - 3',
    '*● Hino Inicial (E.S.):* Hino de teste - 15',
    '*● Oração Inicial*',
    '*● Informativo Mundial das Missões:*\nLink: https://example.com/video',
    '*● Mensagem Musical:* Canção - Grupo',
    'https://example.com/audio',
    '*● Estudo da Lição*',
    '*● Hino Final (E.S.):* Hino de teste - 15',
    '*● Anúncios:*',
    '• Aviso - Imagem\n• indefinido - Indefinido',
    '*● Momentos Prévios 2:*',
    '*● Hinos Congregacionais (Culto):*',
    '*• Hino 1:* Primeiro - 1\n*• Hino 2:* Segundo - indefinido\n*• Hino 3:* indefinido - 3',
    '*● Hino Inicial (Culto):* Hino de teste - 15',
    '*● Oração Intercessora*',
    '*● Provai e Vede:*\nLink: https://example.com/video',
    '*● Dízimos e Ofertas (Recolhimento):* Quero Ofertar',
    '*● Mensagem Musical:* Canção - Grupo',
    'https://example.com/audio',
    '*● Sermão*',
    '*● Hino Final (Culto):* Hino de teste - 15',
    '*● Oração Final*',
    '*● Música de Saída:* Permaneça Em Mim',
    '*Regência:* Pessoa de teste',
    '*Cantor(a) do Dia:* Pessoa de teste',
  ].join('\n\n'))
})

test('preserva formatos legados de domingo e de modelos personalizados sem novas regras explícitas', () => {
  const legacy = legacyOfficialSnapshot('sunday')!
  const values = filledOfficialValues(legacy)
  const output = formatWhatsAppSchedule({ template: legacy, date: '2026-11-08', values })
  assert.ok(output.includes('*● Hino Inicial:* Hino de teste  - 15'))
  assert.ok(output.includes('*• Hino 1:* Primeiro  - 1'))
  assert.ok(output.includes('\n\n• Link: https://example.com/audio'))
  const custom: TemplateDefinition = { id: 'custom-old', name: 'Legado', description: '', blocks: [
    { id: 'h', title: 'Hino', kind: 'hymn', required: true },
    { id: 'm', title: 'Música', kind: 'music-message', required: true },
  ] }
  const previous = formatWhatsAppSchedule({ template: custom, date: '2026-11-08', values: { h: { name: 'A', number: '1' }, m: { song: 'B', responsible: 'C', link: 'https://example.com/a' } } })
  assert.equal(previous, ['```Legado (08/11/2026)```','*● Hino:* A  - 1','*● Música:* B - C','Link: https://example.com/a'].join('\n\n'))
})
