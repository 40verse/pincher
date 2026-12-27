// node --test ad/recolor.test.mjs
import test from 'node:test'
import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
const script = fileURLToPath(new URL('recolor.mjs', import.meta.url))
const run = (inks, ...pair) => {
  const dir = mkdtempSync(join(tmpdir(), 'recolor-')), out = join(dir, 'out.svg')
  writeFileSync(join(dir, 'in.svg'), inks.map((c) => `<path fill="${c}"/>`).join(''))
  const r = spawnSync(process.execPath, [script, join(dir, 'in.svg'), out, ...pair], { encoding: 'utf8' })
  return { code: r.status, said: r.stderr, inks: existsSync(out) ? [...readFileSync(out, 'utf8').matchAll(/"(.*?)"/g)].map((m) => m[1]) : null }
}

test('a family of shades moves and other colours stay', () => {
  const { code, inks } = run(['#f87911', '#ffa050', '#2e8b57', '#101010'], '#f87911', '#a90c17')
  assert.equal(code, 0)
  assert.equal(inks[0], '#a90c17')
  assert.match(inks[1], /^#[0-9a-f]{6}$/)
  assert.notEqual(inks[1], '#ffa050')
  assert.deepEqual(inks.slice(2), ['#2e8b57', '#101010'])
})

test('black, white and grey change only where they match exactly', () => {
  assert.deepEqual(run(['#000000', '#ff0000', '#010101'], '#000000', '#ffffff').inks, ['#ffffff', '#ff0000', '#010101'])
  assert.deepEqual(run(['#ffffff', '#fefefe', '#00ff00'], '#ffffff', '#123456').inks, ['#123456', '#fefefe', '#00ff00'])
  assert.deepEqual(run(['#808080', '#0000ff'], '#808080', '#f87911').inks, ['#f87911', '#0000ff'])
})

test('a colour can become grey, and capitals are read too', () => {
  assert.deepEqual(run(['#F87911', '#ABCDEF'], '#F87911', '#777777').inks, ['#777777', '#ABCDEF'])
})

test('anything that is not two colours is refused before a file is written', () => {
  for (const pair of [[], ['#f87911'], ['red', '#ffffff'], ['#fff', '#000000'], ['#f87911', '#a90c1'], ['#f87911', '#a90c1g'], ['#f87911', '#a90c17', 'x']]) {
    const { code, said, inks } = run(['#f87911'], ...pair)
    assert.equal(code, 2)
    assert.match(said, /six digits/)
    assert.equal(inks, null)
  }
})
