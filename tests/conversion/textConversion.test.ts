import assert from 'node:assert/strict'
import test from 'node:test'
import { recognizeText, planConversion } from '../../src/conversion/textConversion.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import { legacyOfficialSnapshot } from '../../src/templates/templateSnapshot.ts'
import { formatWhatsAppSchedule } from '../../src/formatter/whatsappFormatter.ts'
import type { TemplateDefinition } from '../../src/templates/templateDefinition.ts'
const model: TemplateDefinition = { id: 'custom-example', name: 'Especial', description: '', blocks: [{ id: 'welcome', title: 'Boas-vindas', kind: 'text', required: true }, { id: 'hymn', title: 'Hino', kind: 'hymn', required: true }, { id: 'music', title: 'Música', kind: 'music-message', required: false }] }

test('reconhece rótulos, data e valores no texto formatado pelo modelo', () => {
  const original = formatWhatsAppSchedule({ template: model, date: '2026-11-14', values: { welcome: { value: 'Equipe A' }, hymn: { name: 'Hino A', number: '7' }, music: { song: 'Música A', responsible: 'Grupo A', link: 'https://example.com/a' } } })
  const result = recognizeText(original, model)
  assert.equal(result.status, 'complete'); assert.equal(result.date, '2026-11-14'); assert.equal(result.recognizedCount, 3)
  const plan = planConversion(result, model, {}, [], [])
  assert.deepEqual(plan.freeTextBlocks, []); assert.equal(formatWhatsAppSchedule({ template: model, date: result.date!, values: plan.values }), original)
})
test('preserva trechos parciais literalmente, inclusive CRLF, espaços e símbolos', () => {
  const unknown = '  Observação: testar microfones.  \r\n★ linha extra\r\n'
  const original = `Boas-vindas: Equipe A\r\n${unknown}Hino: Hino A - 7`
  const result = recognizeText(original, model)
  assert.equal(result.source, original); assert.equal(result.status, 'partial')
  assert.deepEqual(planConversion(result, model, {}, [], []).freeTextBlocks, [unknown])
})
test('não aplica texto sem reconhecimento editável e mantém ambiguidades ou títulos duplicados', () => {
  assert.equal(recognizeText('Texto totalmente arbitrário', model).status, 'none')
  const duplicate = recognizeText('Hino: A - 1\nHino: B - 2\nMúsica: apenas um nome', model)
  assert.equal(duplicate.status, 'none'); assert.equal(duplicate.segments.map(s=>s.raw).join(''), duplicate.source)
})
test('exige resolução de conflitos e preserva o trecho recusado e outros valores', () => {
  const result = recognizeText('Boas-vindas: Novo\nHino: B - 2', model)
  const existing = { welcome: { value: 'Anterior' }, music: { song: 'Preservada' } }
  assert.equal(planConversion(result, model, existing, [], []).unresolved, true)
  const kept = planConversion(result, model, existing, [], ['Antes'], { welcome: 'existing' })
  assert.deepEqual(kept.values.welcome, existing.welcome); assert.deepEqual(kept.values.music, existing.music)
  assert.deepEqual(kept.freeTextBlocks, ['Antes','Boas-vindas: Novo\n']); assert.equal(kept.unresolved, false)
  assert.deepEqual(planConversion(result, model, existing, [], [], { welcome: 'converted' }).values.welcome, { value: 'Novo' })
})
test('não restaura automaticamente blocos removidos; conserva o conteúdo como texto livre', () => {
  const result = recognizeText('Boas-vindas: Novo\nHino: A - 1', model)
  const plan = planConversion(result, model, {}, ['welcome'], [])
  assert.equal(plan.values.welcome, undefined); assert.deepEqual(plan.freeTextBlocks, ['Boas-vindas: Novo\n'])
})
test('reconhece listas oficiais e não trunca listas acima do limite', () => {
  const template = officialTemplates.saturday
  const values = { 'congregational-hymns-worship': { items: [{ name: 'A', number: '1' },{ name: 'B', number: '2' }] }, announcements: { items: [{ name: 'Aviso', type: 'Imagem' }] } }
  const result = recognizeText(formatWhatsAppSchedule({ template, date: '2026-11-14', values }), template)
  const plan = planConversion(result, template, {}, [], [])
  assert.deepEqual(plan.values['congregational-hymns-worship'], values['congregational-hymns-worship'])
  assert.deepEqual(plan.values.announcements, values.announcements)
  const tooMany = recognizeText('Hinos Congregacionais (Culto):\nHino 1: A - 1\nHino 2: B - 2\nHino 3: C - 3\nHino 4: D - 4', template)
  assert.equal(tooMany.status, 'none'); assert.equal(tooMany.segments.map(s=>s.raw).join(''), tooMany.source)
})
test('não interpreta cabeçalho com data inválida nem rótulo ambíguo', () => {
  const r = recognizeText('Especial (31/02/2026)\nBoas-vindas: Olá', model)
  assert.equal(r.date, undefined); assert.equal(r.status, 'partial')
  const dup = { ...model, blocks: [...model.blocks, { ...model.blocks[0], id: 'other' }] }
  assert.equal(recognizeText('Boas-vindas: Olá', dup).status, 'none')
})

test('não consome observação como continuação de campo com prefixo obrigatório', () => {
  const template = { ...model, blocks: [...model.blocks, { id: 'link', title: 'Vídeo', kind: 'text' as const, required: true, formatting: { valuePosition: 'new-line' as const, valuePrefix: 'Link: ' } }] }
  const result = recognizeText('Vídeo:\nObservação: teste\nBoas-vindas: Equipe', template)
  assert.equal(result.status, 'partial')
  assert.deepEqual(planConversion(result, template, {}, [], []).freeTextBlocks, ['Vídeo:\nObservação: teste\n'])
})

test('reconhece a saída oficial de sábado e domingo, desambiguando mensagens só por contexto', () => {
  for (const template of Object.values(officialTemplates)) {
    const original = formatWhatsAppSchedule({ template, date: '2026-11-14' })
    const result = recognizeText(original, template)
    const plan = planConversion(result, template, {}, [], [])
    assert.equal(result.status, 'complete'); assert.deepEqual(plan.freeTextBlocks, [])
    assert.equal(formatWhatsAppSchedule({ template, date: '2026-11-14', values: plan.values }), original)
  }
  assert.equal(recognizeText('Mensagem Musical: A - B', officialTemplates.saturday).status, 'none')
})

test('reconverte os modelos oficiais preenchidos com links novos e antigos', () => {
  for (const template of Object.values(officialTemplates)) {
    const values: NonNullable<Parameters<typeof formatWhatsAppSchedule>[0]['values']> = {}
    for (const block of template.blocks) {
      if (block.kind === 'music-message') values[block.id] = { song: 'Música A', responsible: 'Grupo A', link: 'https://example.com/a' }
      if (block.kind === 'hymn') values[block.id] = { name: 'Hino A', number: '7' }
      if (block.kind === 'hymn-group') values[block.id] = { items: [{ name: 'Hino B', number: '8' }] }
    }
    const legacy = legacyOfficialSnapshot(template.id)!
    for (const sourceTemplate of [template, legacy]) {
      const source = formatWhatsAppSchedule({ template: sourceTemplate, date: '2026-11-14', values })
      const result = recognizeText(source, template)
      assert.equal(result.status, 'complete')
      const plan = planConversion(result, template, {}, [], [])
      for (const [id, value] of Object.entries(values)) assert.deepEqual(plan.values[id], value)
      assert.deepEqual(plan.freeTextBlocks, [])
      assert.equal(formatWhatsAppSchedule({ template, date: result.date!, values: plan.values }), formatWhatsAppSchedule({ template, date: '2026-11-14', values }))
    }
    const legacyText = formatWhatsAppSchedule({ template: legacy, date: '2026-11-14', values })
    const legacyPlan = planConversion(recognizeText(legacyText, legacy), legacy, {}, [], [])
    assert.equal(formatWhatsAppSchedule({ template: legacy, date: '2026-11-14', values: legacyPlan.values }), legacyText)
  }
})

test('não consome linha ambígua ou URL inválida como link sem prefixo', () => {
  const template: TemplateDefinition = { ...model, blocks: model.blocks.map(block => block.id === 'music' ? { ...block, formatting: { linkPrefix: '' } } : block) }
  for (const line of ['https://', 'https://example.com/a observação', 'Observação: https://example.com/a', 'ftp://example.com/a']) {
    const result = recognizeText(`Música: A - B\n\n${line}\nBoas-vindas: Equipe`, template)
    const plan = planConversion(result, template, {}, [], [])
    assert.equal(result.status, 'partial')
    assert.deepEqual(plan.values.music, { song: 'A', responsible: 'B', link: '' })
    assert.ok(plan.freeTextBlocks.join('').includes(line))
  }
})

test('reconhece dez anúncios e preserva literalmente listas acima do limite', () => {
  const template = officialTemplates.saturday
  const list = Array.from({ length: 11 }, (_, i) => `• Aviso ${i+1} - Imagem`)
  const ten = `Anúncios:\n${list.slice(0,10).join('\n')}\nRegência: Equipe`
  const plan = planConversion(recognizeText(ten, template), template, {}, [], [])
  assert.deepEqual(plan.values.announcements, { items: Array.from({ length: 10 }, (_, i) => ({ name: `Aviso ${i+1}`, type: 'Imagem' })) })
  const eleven = `Anúncios:\n${list.join('\n')}\nRegência: Equipe`
  const result = recognizeText(eleven, template)
  const overflow = planConversion(result, template, {}, [], [])
  assert.equal(result.status, 'partial')
  assert.equal(overflow.values.announcements, undefined)
  assert.equal(overflow.freeTextBlocks.join(''), `Anúncios:\n${list.join('\n')}\n`)
})
