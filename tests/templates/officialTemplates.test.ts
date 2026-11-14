
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { officialTemplates } from '../../src/templates/officialTemplates.ts'
import type { TemplateDefinition } from '../../src/templates/templateDefinition.ts'
import { captureTemplateSnapshot, legacyOfficialSnapshot } from '../../src/templates/templateSnapshot.ts'
import { createBlock, createEmptyTemplate, duplicateBlock, duplicateTemplate, makeCustomTemplateRecord, moveBlock, readCustomTemplateDefinition, removeBlock } from '../../src/templates/customTemplates.ts'

const saturday = officialTemplates.saturday
const sunday = officialTemplates.sunday

const saturdayIds = [
  'pre-moments-1',
  'congregational-hymns-sabbath-school',
  'opening-hymn-sabbath-school',
  'opening-prayer',
  'world-mission-report',
  'musical-message-1',
  'lesson-study',
  'closing-hymn-sabbath-school',
  'announcements',
  'pre-moments-2',
  'congregational-hymns-worship',
  'opening-hymn-worship',
  'intercessory-prayer',
  'prove-and-see',
  'tithes-and-offerings',
  'musical-message-2',
  'sermon',
  'closing-hymn-worship',
  'closing-prayer',
  'exit-music',
  'conductor',
  'singer-of-the-day',
]

const sundayIds = [
  'pre-moments',
  'congregational-hymns',
  'opening-hymn',
  'opening-intercessory-prayer',
  'last-year-prove-and-see',
  'tithes-and-offerings',
  'musical-message',
  'sermon',
  'closing-hymn',
  'closing-prayer',
  'exit-music',
  'conductor',
  'singer-of-the-day',
]

test('defines Saturday and Sunday official templates', () => {
  assert.equal(saturday.id, 'saturday')
  assert.equal(sunday.id, 'sunday')
  assert.equal(saturday.blocks.length, 22)
  assert.equal(sunday.blocks.length, 13)
})

test('preserves the exact official block order', () => {
  assert.deepEqual(
    saturday.blocks.map((block) => block.id),
    saturdayIds,
  )

  assert.deepEqual(
    sunday.blocks.map((block) => block.id),
    sundayIds,
  )
})

test('keeps every block ID unique within each template', () => {
  for (const template of [saturday, sunday]) {
    const ids = template.blocks.map((block) => block.id)

    assert.equal(new Set(ids).size, ids.length)
  }
})

test('limits optional congregational hymn groups to three items', () => {
  const groups = [
    saturday.blocks.find(
      (block) => block.id === 'congregational-hymns-sabbath-school',
    ),
    saturday.blocks.find(
      (block) => block.id === 'congregational-hymns-worship',
    ),
    sunday.blocks.find(
      (block) => block.id === 'congregational-hymns',
    ),
  ]

  for (const group of groups) {
    assert.ok(group)
    assert.equal(group.kind, 'hymn-group')
    assert.equal(group.required, false)
    assert.equal(group.maxItems, 3)
  }
})

test('keeps required hymns and musical messages in the official templates', () => {
  for (const template of [saturday, sunday]) {
    for (const block of template.blocks) {
      if (block.kind === 'hymn' || block.kind === 'music-message') {
        assert.equal(block.required, true, `${template.id}: ${block.id}`)
      }
    }
  }
})

test('preserves required announcements and their default presentation type', () => {
  const announcements = saturday.blocks.find(
    (block) => block.id === 'announcements',
  )

  assert.ok(announcements)
  assert.equal(announcements.kind, 'announcements')
  assert.equal(announcements.required, true)

  assert.deepEqual(
    announcements.fields?.map((field) => ({
      id: field.id,
      required: field.required,
      defaultValue: field.defaultValue,
    })),
    [
      { id: 'name', required: false, defaultValue: undefined },
      { id: 'type', required: false, defaultValue: 'Indefinido' },
    ],
  )
})

test('protects the offering and exit-music values in both templates', () => {
  for (const template of [saturday, sunday]) {
    const offerings = template.blocks.find(
      (block) => block.id === 'tithes-and-offerings',
    )
    const exitMusic = template.blocks.find(
      (block) => block.id === 'exit-music',
    )

    assert.ok(offerings)
    assert.ok(exitMusic)

    assert.equal(offerings.kind, 'fixed')
    assert.deepEqual(offerings.protectedValues, ['Quero Ofertar'])

    assert.equal(exitMusic.kind, 'fixed')
    assert.deepEqual(exitMusic.protectedValues, ['Permaneça Em Mim'])
  }
})

test('allows removing only the optional second pre-moments block in a copy', () => {
  const block = saturday.blocks.find(
    (item) => item.id === 'pre-moments-2',
  )

  assert.ok(block)
  assert.equal(block.kind, 'fixed')
  assert.equal(block.required, false)
  assert.equal(block.removableInCopy, true)
})

test('uses Indefinido as the default for conductor and singer fields', () => {
  for (const template of [saturday, sunday]) {
    for (const id of ['conductor', 'singer-of-the-day']) {
      const block = template.blocks.find((item) => item.id === id)

      assert.ok(block, `${template.id}: ${id}`)
      assert.equal(block.required, true)
      assert.equal(block.fields?.[0]?.defaultValue, 'Indefinido')
    }
  }
})

test('accepts official templates through the shared definition without changing their IDs', () => {
  const templates: TemplateDefinition[] = [saturday, sunday]
  assert.deepEqual(templates.map((template) => template.id), ['saturday', 'sunday'])
  assert.deepEqual(templates.map((template) => template.blocks.length), [22, 13])
  const copy: TemplateDefinition = structuredClone(templates[0])
  copy.id = 'custom-example'
  copy.blocks[0].title = 'Personalizado'
  assert.equal(saturday.id, 'saturday')
  assert.equal(saturday.blocks[0].title, 'Momentos Prévios 1')
})

test('declares official headers, special punctuation and links in the definitions', () => {
  assert.equal(saturday.headerName, 'Culto de Sábado')
  assert.equal(sunday.headerName, 'Culto de Domingo')
  for (const template of [saturday, sunday]) {
    assert.equal(template.blocks.find((block) => block.id === 'sermon')?.formatting?.punctuation, '')
    assert.deepEqual(template.blocks.find((block) => block.id === 'conductor')?.formatting,
      { marker: '', emptyValue: 'Indefinido' })
  }
  assert.equal(saturday.blocks.find((block) => block.id === 'world-mission-report')?.formatting?.valuePosition, 'new-line')
  assert.equal(saturday.blocks.find((block) => block.id === 'musical-message-1')?.formatting?.linkMarker, '')
  assert.equal(sunday.blocks.find((block) => block.id === 'musical-message')?.formatting?.linkMarker, '• ')
  assert.equal(saturday.blocks.find((block) => block.id === 'announcements')?.maxItems, 10)
})

test('declares the three official dependencies on existing hymn groups', () => {
  const pairs = [
    [saturday, 'pre-moments-1', 'congregational-hymns-sabbath-school'],
    [saturday, 'pre-moments-2', 'congregational-hymns-worship'],
    [sunday, 'pre-moments', 'congregational-hymns'],
  ] as const
  for (const [template, momentId, groupId] of pairs) {
    assert.equal(template.blocks.find((block) => block.id === momentId)?.visibleWhenItemsIn, groupId)
    assert.equal(template.blocks.find((block) => block.id === groupId)?.kind, 'hymn-group')
  }
})

test('captures a validated independent snapshot of each official definition', () => {
  for (const template of [saturday, sunday]) {
    const snapshot = captureTemplateSnapshot(template)
    const legacy = legacyOfficialSnapshot(template.id)!
    const compatible = structuredClone(snapshot)
    for (const block of compatible.blocks) {
      delete block.removeTogetherWith
      for (const field of block.fields ?? []) delete field.inputType
      if (block.kind === 'hymn' || block.kind === 'hymn-group') {
        assert.equal(block.formatting?.itemSeparator, ' - ')
        if (block.kind === 'hymn') delete block.formatting
        else if (block.formatting) delete block.formatting.itemSeparator
      }
      if (block.kind === 'music-message' && block.formatting) {
        assert.equal(block.formatting.linkPrefix, '')
        block.formatting.linkPrefix = 'Link: '
      }
    }
    assert.deepEqual(compatible, legacy)
    snapshot.blocks[0].title = 'Alterado'
    assert.notEqual(template.blocks[0].title, 'Alterado')
    assert.notEqual(legacyOfficialSnapshot(template.id)?.blocks[0].title, 'Alterado')
  }
})

test('rejects duplicate IDs, invalid field types and invalid dependencies in snapshots', () => {
  const duplicate = structuredClone(saturday)
  duplicate.blocks[1].id = duplicate.blocks[0].id
  assert.throws(() => captureTemplateSnapshot(duplicate), /inválida/)
  const missing = structuredClone(saturday)
  missing.blocks[0].visibleWhenItemsIn = 'missing'
  assert.throws(() => captureTemplateSnapshot(missing), /inválida/)
  const malformed = structuredClone(sunday)
  malformed.blocks[0].required = 'true' as never
  assert.throws(() => captureTemplateSnapshot(malformed), /inválida/)
})

test('creates, duplicates, reorders and removes custom blocks without mutating the source', () => {
  const source = duplicateTemplate(saturday, 'custom-copy')
  const before = structuredClone(source)
  const duplicated = duplicateBlock(source, 'pre-moments-2', 'new-block')
  assert.equal(duplicated.blocks.length, 23)
  assert.equal(duplicated.blocks.find(block => block.id === 'new-block')?.removeTogetherWith, undefined)
  const moved = moveBlock(duplicated, 'new-block', -1)
  assert.equal(moved.blocks.findIndex(block => block.id === 'new-block'), duplicated.blocks.findIndex(block => block.id === 'new-block') - 1)
  const removed = removeBlock(moved, 'congregational-hymns-worship')
  assert.equal(removed.blocks.find(block => block.id === 'pre-moments-2')?.visibleWhenItemsIn, undefined)
  assert.deepEqual(removed.blocks.find(block => block.id === 'pre-moments-2')?.removeTogetherWith, [])
  assert.deepEqual(source, before)
  assert.doesNotThrow(() => captureTemplateSnapshot(removed))
})

test('validates managed records and protects official identifiers', () => {
  const definition = { ...createEmptyTemplate('custom-new'), blocks: [createBlock('text', 'welcome')] }
  const record = makeCustomTemplateRecord(definition, null, '2026-11-14T00:00:00.000Z')
  assert.deepEqual(readCustomTemplateDefinition(record), definition)
  const updated = makeCustomTemplateRecord({ ...definition, name: 'Atualizado' }, record, record.updatedAt)
  assert.ok(updated.updatedAt > record.updatedAt)
  assert.equal(updated.createdAt, record.createdAt)
  assert.throws(() => makeCustomTemplateRecord({ ...definition, id: 'saturday' }), /reservado/)
  assert.throws(() => readCustomTemplateDefinition({ ...record, name: 'Incompatível' }), /Metadados/)
  assert.throws(() => makeCustomTemplateRecord(createEmptyTemplate('custom-empty')), /bloco/)
})

test('validates cascade removal references and rejects cycles or required targets', () => {
  const template = createEmptyTemplate('custom-cascade')
  template.blocks = [{ id: 'a', title: 'A', kind: 'fixed', required: false, removableInCopy: true, removeTogetherWith: ['b'] },
    { id: 'b', title: 'B', kind: 'text', required: false, removableInCopy: true }]
  assert.doesNotThrow(() => captureTemplateSnapshot(template))
  const cyclic = structuredClone(template)
  cyclic.blocks[1].removeTogetherWith = ['a']
  assert.throws(() => captureTemplateSnapshot(cyclic), /inválida/)
  const required = structuredClone(template)
  required.blocks[1].required = true
  assert.throws(() => captureTemplateSnapshot(required), /inválida/)
  const missing = structuredClone(template)
  missing.blocks[0].removeTogetherWith = ['missing']
  assert.throws(() => captureTemplateSnapshot(missing), /inválida/)
})

test('declara as novas regras oficiais sem alterar snapshots antigos ou o limite de anúncios', () => {
  for (const template of [saturday, sunday]) {
    const legacy = legacyOfficialSnapshot(template.id)!
    const current = captureTemplateSnapshot(template)
    const duplicate = duplicateTemplate(template, `custom-${template.id}`)
    for (const block of current.blocks) {
      const old = legacy.blocks.find(item => item.id === block.id)!
      const copy = duplicate.blocks.find(item => item.id === block.id)!
      if (block.kind === 'hymn' || block.kind === 'hymn-group') {
        assert.equal(block.formatting?.itemSeparator, ' - ')
        assert.equal(old.formatting?.itemSeparator, undefined)
        assert.equal(copy.formatting?.itemSeparator, ' - ')
      }
      if (block.kind === 'music-message') {
        assert.equal(block.formatting?.linkPrefix, '')
        assert.equal(old.formatting?.linkPrefix, 'Link: ')
        assert.equal(copy.formatting?.linkPrefix, '')
        assert.equal(block.formatting?.linkMarker, old.formatting?.linkMarker)
      }
      if (block.kind === 'announcements') {
        assert.equal(block.maxItems, 10)
        assert.equal(old.maxItems, 10)
      }
    }
  }
})
