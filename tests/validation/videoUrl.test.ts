import assert from 'node:assert/strict'
import test from 'node:test'
import { validateVideoUrl } from '../../src/validation/videoUrl.ts'

test('aceita links HTTP e HTTPS absolutos', () => {
  assert.equal(validateVideoUrl('https://example.com/video'), null)
  assert.equal(validateVideoUrl('http://example.com/video?id=123'), null)
})

test('marca links vazios como pendentes', () => {
  assert.equal(validateVideoUrl(''), 'empty')
  assert.equal(validateVideoUrl('   '), 'empty')
})

test('rejeita endereços sem protocolo e URLs incompletas', () => {
  assert.equal(validateVideoUrl('www.example.com/video'), 'invalid')
  assert.equal(validateVideoUrl('https://'), 'invalid')
  assert.equal(validateVideoUrl('not a URL'), 'invalid')
})

test('rejeita protocolos que não sejam HTTP ou HTTPS', () => {
  assert.equal(validateVideoUrl('javascript:alert(1)'), 'invalid')
  assert.equal(validateVideoUrl('ftp://example.com/video'), 'invalid')
  assert.equal(validateVideoUrl('mailto:test@example.com'), 'invalid')
})
