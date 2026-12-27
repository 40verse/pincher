// node paint.mjs art : draws some of Pincher's drawings as pictures, for the paper and the cards
import { createRequire } from 'node:module'
import { readFileSync, writeFileSync } from 'node:fs'
const need = createRequire(process.env.RESVG || import.meta.url)
const { Resvg, initWasm } = need('@resvg/resvg-wasm')
await initWasm(readFileSync(need.resolve('@resvg/resvg-wasm/index_bg.wasm')))
const dir = process.argv[2] || 'art'
const paint = (svg, width, to) => writeFileSync(`${dir}/${to}-t.png`, new Resvg(svg, { fitTo: { mode: 'width', value: width } }).render().asPng())
for (const [name, width] of [['paper', 2200], ['valley', 1600], ['badge', 1000], ['ink', 1100], ['glow', 1100], ['portrait', 900], ['portrait-crisp', 2400], ['portrait-red', 2400]]) paint(readFileSync(`${dir}/${name}.svg`, 'utf8'), width, name)
// The parts of the portrait that the camera goes in on, drawn again from the same SVG, much larger.
for (const [part, [x, y, w, h], size] of [['close', [0.095, 0.215, 0.39, 0.357], 2400], ['iris', [0.19, 0.325, 0.2, 0.1368], 3000]]) for (const [name, to] of [['portrait-crisp', part], ['portrait-red', `${part}-red`]]) paint(readFileSync(`${dir}/${name}.svg`, 'utf8').replace(/<svg [^>]*>/, (head) => {
  const [, , wide, high] = head.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w * wide}" height="${h * high}" viewBox="${x * wide} ${y * high} ${w * wide} ${h * high}">`
}), size, to)
