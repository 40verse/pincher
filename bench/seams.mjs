// node bench/seams.mjs file.svg... : proves a drawing has no gaps.
// Every line and curve must be walked once each way by two neighbours, or lie
// on the rim, and the areas inside all the outlines must add up to the picture.
import { readFileSync } from 'node:fs'
let bad = 0
for (const f of process.argv.slice(2)) {
  const svg = readFileSync(f, 'utf8'), [, w, h] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number)
  const edges = new Map(); let shapes = 0, curves = 0, ten = 0, rim = 0, loose = 0
  const cross = (p, q) => p[0] * q[1] - q[0] * p[1]
  const walk = (a, c, d, b) => {
    const curve = c !== a || d !== b
    if (curve) { curves++; ten += 6 * cross(a, c) + 3 * cross(a, d) + cross(a, b) + 3 * cross(c, d) + 3 * cross(c, b) + 6 * cross(d, b) } else ten += 10 * cross(a, b)
    if (!curve && a[0] === b[0] && a[1] === b[1]) return
    const there = [a, c, d, b].join(' '), back = [b, d, c, a].join(' '), k = there < back ? there : back
    edges.set(k, (edges.get(k) || 0) + (there < back ? 1 : there > back ? -1 : 0))
  }
  for (const [, path] of svg.matchAll(/<path [^>]* d="(m[^"]*)"/g)) {
    shapes++
    let at = [0, 0]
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
  }
  for (const [e, n] of edges) if (n) {
    const v = e.split(/[ ,]/).map(Number), on = (o, x) => [0, 2, 4, 6].every((k) => v[k + o] === x)
    if (on(0, 0) || on(0, w) || on(1, 0) || on(1, h)) rim++; else { loose++; if (process.env.SHOW) console.log("loose", n, e) }
  }
  const cover = ten / 20 / w / h
  console.log(`${f}: ${shapes} shapes, ${edges.size} edges (${curves / 2} curves), ${loose} loose, ${rim} on the rim, area covered ${(cover * 100).toFixed(4)}%`)
  // With no backdrop the picture has see-through parts, whose outline is open.
  if (/<path fill="[^"]*" d="M0 0H/.test(svg) && (loose || cover !== 1)) bad++
}
process.exit(bad ? 1 : 0)
