// node bench/alpha.mjs picture.rgba drawing.svg... : checks that a drawing is
// see-through exactly where the picture is. Each drawing is painted by resvg at
// its own size and four times larger. Away from the outline every pixel must be
// there or gone. Along it, the opacity must be close on average.
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { initWasm, Resvg } from '@resvg/resvg-wasm'
await initWasm(readFileSync(createRequire(import.meta.url).resolve('@resvg/resvg-wasm/index_bg.wasm')))
const [picture, ...files] = process.argv.slice(2)
if (!files.length) { console.error('usage: node bench/alpha.mjs picture.rgba drawing.svg...'); process.exit(2) }
const want = readFileSync(picture)
// Where two shapes meet, soft edges can add up to a hair less than solid.
const SOLID = 245
let bad = 0
for (const f of files) {
  const svg = readFileSync(f, 'utf8'), [, w, h] = svg.match(/width="(\d+)" height="(\d+)"/).map(Number)
  if (w * h * 4 !== want.length) throw new Error(`${f} is not the size of ${picture}`)
  for (const zoom of [1, 4]) {
    const got = new Resvg(svg, { fitTo: { mode: 'width', value: w * zoom } }).render().pixels
    let spill = 0, thin = 0, rim = 0, off = 0
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let lo = 255, hi = 0, sum = 0, least = 255, most = 0
      for (let j = Math.max(y - 1, 0); j <= Math.min(y + 1, h - 1); j++) for (let i = Math.max(x - 1, 0); i <= Math.min(x + 1, w - 1); i++) { const a = want[(j * w + i) * 4 + 3]; lo = Math.min(lo, a); hi = Math.max(hi, a) }
      for (let j = 0; j < zoom; j++) for (let i = 0; i < zoom; i++) { const a = got[((y * zoom + j) * w * zoom + x * zoom + i) * 4 + 3]; sum += a; least = Math.min(least, a); most = Math.max(most, a) }
      if (hi === 0) spill += most > 0
      else if (lo === 255) thin += least < SOLID
      else { rim++; off += Math.abs(sum / zoom / zoom - want[(y * w + x) * 4 + 3]) }
    }
    const mean = rim ? off / rim : 0, wrong = spill || thin || mean > 16
    if (wrong) bad++
    console.log(`${wrong ? 'BAD ' : ''}${f} at ${zoom}x: ${spill} pixels painted outside, ${thin} not solid inside, off by ${mean.toFixed(1)} of 255 on average along the outline (${rim} pixels)`)
  }
}
process.exit(bad ? 1 : 0)
