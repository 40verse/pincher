// node bench/seams.mjs [--opaque] file.svg... : proves a drawing has no gaps.
// Every line and curve must be walked exactly twice, once each way by two
// neighbours, or once along the rim. The areas inside all the outlines must
// add up to the picture. The see-through part, which a drawing says itself by
// what it cuts off, counts as a neighbour like any other. A line that one shape
// walks out along and back again is a sliver with no width, and does not count.
// No shape may run backwards: it would cancel out one that covers something.
// A sliver may, where the curves on its two sides cross. That leaves no gap, so
// it passes below one pixel of the picture, or thinner than a quarter of one.
//   --opaque  the picture has no see-through pixels, so neither may the drawing
import { readFileSync } from 'node:fs'
const args = process.argv.slice(2), files = args.filter((a) => a !== '--opaque'), opaque = files.length < args.length
if (!files.length || files.some((f) => f.startsWith('-'))) { console.error('usage: node bench/seams.mjs [--opaque] file.svg...'); process.exit(2) }
let bad = 0
for (const f of files) {
  const svg = readFileSync(f, 'utf8'), [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number), pixel = w / svg.match(/width="(\d+)"/)[1]
  const edges = new Map(); let curves = 0, ten = 0, long = 0, rim = 0, loose = 0, backwards = 0
  let own
  const cross = (p, q) => p[0] * q[1] - q[0] * p[1]
  const walk = (a, c, d, b) => {
    const curve = c !== a || d !== b
    long += Math.hypot(b[0] - a[0], b[1] - a[1])
    if (curve) { curves++; ten += 6 * cross(a, c) + 3 * cross(a, d) + cross(a, b) + 3 * cross(c, d) + 3 * cross(c, b) + 6 * cross(d, b) } else ten += 10 * cross(a, b)
    if (!curve && a[0] === b[0] && a[1] === b[1]) return
    const there = [a, c, d, b].join(' '), back = [b, d, c, a].join(' '), k = there < back ? there : back
    const way = there < back ? 1 : there > back ? -1 : 0, e = own.get(k) || { way: 0, times: 0 }
    e.way += way
    e.times++
    own.set(k, e)
  }
  const outline = (path) => {
    let at = [0, 0]
    const before = ten, start = long
    own = new Map()
    for (const sub of path.split('z').filter(Boolean)) {
      let first
      for (const [, op, rest] of sub.matchAll(/([mlc])([^mlc]*)/g)) {
        const n = rest.match(/-?\d+/g).map(Number), size = op === 'c' ? 6 : 2
        for (let i = 0; i < n.length; i += size) {
          const p = Array.from({ length: size / 2 }, (_, k) => [at[0] + n[i + 2 * k], at[1] + n[i + 2 * k + 1]])
          if (op === 'm') first = p[0]; else if (op === 'l') walk(at, at, p[0], p[0]); else walk(at, p[0], p[1], p[2])
          at = p.at(-1)
        }
      }
      walk(at, at, first, first)
      at = first
    }
    const inside = (before - ten) / 20 / pixel ** 2, thick = inside / ((long - start) / 2 / pixel)
    if (inside > 1 && thick > 0.25) { backwards++; if (process.env.SHOW) console.log('backwards', inside, thick, path.slice(0, 120)) }
    for (const [k, { way }] of own) {
      if (way === 0) continue
      const e = edges.get(k) || { way: 0, times: 0 }
      e.way += way
      e.times += Math.abs(way)
      edges.set(k, e)
    }
  }
  const drawn = [...svg.matchAll(/<path fill="[^"]*" stroke="[^"]*" d="(m[^"]*)"/g)]
  for (const [, path] of drawn) outline(path)
  const solid = drawn.length ? ten / 20 / w / h : 0
  // What is cut off: the whole frame, then each see-through region from "M0 0".
  const cut = svg.match(/<clipPath id="c"><path clip-rule="evenodd" d="M0 0H\d+V\d+H0z([^"]*)"/)
  for (const path of (cut?.[1] || '').split('M0 0').filter(Boolean)) outline(path)
  // With no shapes at all, everything is see-through.
  const cover = drawn.length ? ten / 20 / w / h : 1
  for (const [e, { way, times }] of edges) {
    if (way === 0 && times === 2) continue
    const v = e.split(/[ ,]/).map(Number), on = (o, x) => [0, 2, 4, 6].every((k) => v[k + o] === x)
    if (times === 1 && (on(0, 0) || on(0, w) || on(1, 0) || on(1, h))) rim++
    else { loose++; if (process.env.SHOW) console.log('loose', way, times, e) }
  }
  const wrong = [loose && `${loose} loose edges`, backwards && `${backwards} shapes backwards`, cover !== 1 && 'the areas do not add up', opaque && solid !== 1 && 'see-through where the picture is not'].filter(Boolean)
  if (wrong.length) bad++
  const pc = (v) => `${(v * 100).toFixed(4)}%`
  console.log(`${wrong.length ? `BAD (${wrong.join(', ')}) ` : ''}${f}: ${drawn.length} shapes, ${edges.size} edges (${curves / 2} curves), ${loose} loose, ${rim} on the rim, area covered ${pc(cover)}${solid === cover ? '' : `, of which ${pc(cover - solid)} see-through`}`)
}
process.exit(bad ? 1 : 0)
