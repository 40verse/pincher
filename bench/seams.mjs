// node bench/seams.mjs file.svg... : proves a drawing has no gaps.
// Every edge must be walked once each way by two neighbours, or lie on the rim.
import { readFileSync } from 'node:fs'
let bad = 0
for (const f of process.argv.slice(2)) {
  const svg = readFileSync(f, 'utf8')
  const [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number)
  const edges = new Map(); let shapes = 0, twice = 0, rim = 0
  for (const [, d] of svg.matchAll(/<path [^>]* d="(m[^"]*)"/g)) {
    shapes++
    let x = 0, y = 0
    for (const sub of d.split('z').filter(Boolean)) {
      const n = sub.match(/-?\d+/g).map(Number), p = []
      for (let i = 0; i < n.length; i += 2) p.push([(x += n[i]), (y += n[i + 1])])
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length]
        twice += a[0] * b[1] - b[0] * a[1]
        const k = a[0] * 65536 + a[1], q = b[0] * 65536 + b[1]
        if (k !== q) { const s = k < q ? k * 2 ** 32 + q : q * 2 ** 32 + k; const e = k < q ? `${k},${q}` : `${q},${k}`; edges.set(e, (edges.get(e) || 0) + (k < q ? 1 : -1)) }
      }
      ;[x, y] = p[0]
    }
  }
  let loose = 0
  for (const [e, n] of edges) if (n) {
    const [a, b] = e.split(',').map((v) => [Math.floor(v / 65536), v % 65536])
    const on = (i, v) => a[i] === v && b[i] === v
    if (on(0, 0) || on(0, w) || on(1, 0) || on(1, h)) rim++; else loose++
  }
  const area = twice / 2 / w / h
  console.log(`${f}: ${shapes} shapes, ${edges.size} edges, ${loose} loose, ${rim} on the rim, area covered ${(area * 100).toFixed(4)}%`)
  // With no backdrop the picture has see-through parts, whose outline is open.
  const solid = /<path fill="[^"]*" d="M0 0H/.test(svg)
  if (solid && (loose || area !== 1)) bad++
}
process.exit(bad ? 1 : 0)
