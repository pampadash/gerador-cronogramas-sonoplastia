import assert from 'node:assert/strict'
import test from 'node:test'
import { formatWhatsAppSchedule } from '../../src/formatter/whatsappFormatter.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'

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
  assert.ok(result.includes('*● Hino Final:* Hino Final  - 15'))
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
  assert.ok(result.includes('*• Hino 1:* Primeiro  - 1'))
  assert.ok(result.includes('*• Hino 3:* Terceiro  - 3'))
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
  assert.ok(saturday.includes('*● Mensagem Musical:* Canção\n\nLink: https://example.com/audio'))

  const sunday = formatWhatsAppSchedule({
    template: officialTemplates.sunday,
    date: '25/10/2026',
    values: {
      'musical-message': { song: '', responsible: 'Grupo', link: 'https://example.com/audio' },
    },
  })
  assert.ok(sunday.includes('*● Mensagem Musical:* Grupo\n\n• Link: https://example.com/audio'))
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