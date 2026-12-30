import assert from 'node:assert/strict'
import test from 'node:test'
import { getImageExtension, isValidImageBuffer } from './image-upload.js'

test('allows supported image types and maps them to safe extensions', () => {
  assert.equal(getImageExtension('image/jpeg'), '.jpg')
  assert.equal(getImageExtension('image/png'), '.png')
  assert.equal(getImageExtension('image/gif'), '.gif')
  assert.equal(getImageExtension('image/webp'), '.webp')
  assert.equal(getImageExtension('image/svg+xml'), null)
})

test('checks image signatures instead of trusting the uploaded MIME type', () => {
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  assert.equal(isValidImageBuffer('image/png', pngHeader), true)
  assert.equal(isValidImageBuffer('image/jpeg', pngHeader), false)
  assert.equal(isValidImageBuffer('image/svg+xml', pngHeader), false)
})
