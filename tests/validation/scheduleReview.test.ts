import assert from 'node:assert/strict'
import test from 'node:test'
import { reviewSchedule } from '../../src/validation/scheduleReview.ts'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import type { TemplateDefinition } from '../../src/templates/templateDefinition.ts'
const template: TemplateDefinition = { id: 'custom-review', name: 'Revisão', description: '', blocks: [{ id: 'a', title: 'Obrigatório', kind: 'text', required: true }, { id: 'b', title: 'Opcional', kind: 'text', required: false }, { id: 'c', title: 'Sem substituto', kind: 'text', required: true, formatting: { emptyValue: '' } }, { id: 'd', title: 'Fixo', kind: 'fixed', required: true }, { id: 'e', title: 'Lista', kind: 'hymn-group', required: false, maxItems: 1 }] }
test('destaca obrigatórios vazios, não sinaliza fixos e opcionais, diferencia bloqueio', () => {
  const issues = reviewSchedule(template, {}, [])
  assert.deepEqual(issues.map(i=>[i.blockId,i.severity]), [['a','warning'],['c','error']])
  assert.deepEqual(reviewSchedule(template, { a: { value: 'A' }, c: 'C' }, []), [])
})
test('ignora omissões associadas e sinaliza excesso de itens', () => {
  const issues = reviewSchedule(template, { e: { items: [{ name: 'A' },{ name: 'B' }] } }, ['a','c'])
  assert.deepEqual(issues.map(i=>[i.blockId,i.severity]), [['e','error']])
})
test('identifica responsáveis indefinidos, links inválidos e não exige os opcionais da mensagem musical', () => {
  const issues = reviewSchedule(officialTemplates.saturday, { 'world-mission-report': 'http://', regency: 'Indefinido' }, [])
  assert.ok(issues.some(i=>i.label.includes('Regência')))
  assert.ok(issues.some(i=>i.message.includes('Link HTTP(S) inválido')))
  assert.ok(!issues.some(i=>i.label.includes('Mensagem Musical') && i.label.includes('Link')))
})

test('aceita dez anúncios oficiais e impede salvar uma lista acima do limite', () => {
  const template = officialTemplates.saturday
  const items = Array.from({ length: 11 }, (_, i) => ({ name: `Aviso ${i+1}`, type: 'Imagem' }))
  assert.ok(!reviewSchedule(template, { announcements: { items: items.slice(0,10) } }, []).some(issue => issue.blockId === 'announcements' && issue.severity === 'error'))
  assert.ok(reviewSchedule(template, { announcements: { items } }, []).some(issue => issue.blockId === 'announcements' && issue.severity === 'error'))
})
