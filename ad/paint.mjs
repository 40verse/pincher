// node paint.mjs art : draws two of Pincher's drawings as pictures, for the paper and the race cards
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const need = createRequire(process.env.RESVG || import.meta.url)
const { Resvg, initWasm } = need('@resvg/resvg-wasm')
await initWasm(readFileSync(need.resolve('@resvg/resvg-wasm/index_bg.wasm')))
const dir = process.argv[2] || 'art'
for (const [name, width] of [['paper', 2200], ['valley', 1600]]) {
  writeFileSync(`${dir}/${name}-t.png`, new Resvg(readFileSync(`${dir}/${name}.svg`, 'utf8'), { fitTo: { mode: 'width', value: width } }).render().asPng())
}
