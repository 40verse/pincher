// node --test bench/seams.test.mjs : the gap checker has to notice each kind of damage.
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const script = fileURLToPath(new URL('seams.mjs', import.meta.url))
const dir = mkdtempSync(join(tmpdir(), 'seams-'))
const check = (body, ...options) => {
  const f = join(dir, 'x.svg')
  writeFileSync(f, `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10" viewBox="0 0 200 100">\n${body.join('\n')}\n</svg>\n`)
  const r = spawnSync(process.execPath, [script, ...options, f], { encoding: 'utf8' })
  return r.status === 0 ? 'good' : r.stdout
}
const shape = (ink, d) => `<path fill="${ink}" stroke="${ink}" d="${d}"/>`
const back = '<path fill="#112233" d="M0 0H200V100H0z"/>'
const left = shape('#112233', 'm0 0l100 0 0 100-100 0z'), right = shape('#445566', 'm100 0l100 0 0 100-100 0z')
const cut = '<clipPath id="c"><path clip-rule="evenodd" d="M0 0H200V100H0zM0 0m100 0l100 0 0 100-100 0z"/></clipPath>'

test('a whole drawing passes', () => {
  assert.equal(check([back, left, right], '--opaque'), 'good')
  assert.equal(check([cut, left]), 'good')
  assert.equal(check([]), 'good')
})

test('a missing shape is found, with a backdrop or without one', () => {
  for (const body of [[back, left], [left]]) assert.match(check(body), /BAD.*do not add up/)
})

test('a picture with nothing see-through may not have a see-through drawing', () => {
  assert.match(check([cut, left], '--opaque'), /BAD.*see-through where the picture is not/)
  assert.match(check([], '--opaque'), /BAD.*see-through where the picture is not/)
})

test('a neighbour that stops a tenth of a pixel short is found', () => {
  assert.match(check([back, left, shape('#445566', 'm101 0l99 0 0 100-99 0z')], '--opaque'), /BAD.*loose/)
})

test('a shape drawn twice is found, even when one copy runs backwards', () => {
  assert.match(check([back, left, right, right], '--opaque'), /BAD.*loose/)
  const inside = 'm120 20l20 0 0 20-20 0z', other = 'm120 20l0 20 20 0 0-20z'
  assert.match(check([back, left, right, shape('#778899', inside), shape('#778899', other)], '--opaque'), /BAD.*1 shapes backwards/)
})

test('a sliver may be inside out, but only a thin one', () => {
  // The two sides of a strip cross: each neighbour reaches over the other.
  const crossed = (by) => [back, shape('#112233', `m0 0l${100 + by} 0 0 100-${100 + by} 0z`), shape('#778899', `m100 0l0 100 ${by} 0 0-100z`), right]
  assert.equal(check(crossed(2), '--opaque'), 'good')
  assert.match(check(crossed(5), '--opaque'), /BAD.*1 shapes backwards/)
})
