// node bench/race.mjs : times every tracer on the same pictures, then judges
// each SVG by drawing it with resvg and comparing with the original.
//   RUNS=20  SECONDS=60  PINCHER=path  PYTHON="python3"  PICTURES=folder
//   POTRACE=path adds Potrace, on the black and white picture only.
//   PICTURE=name TOOL=name reruns one part and keeps the other results.
//   CRABHIVE=path/to/mod.js adds CRABHIVE's own tracer, which is not public.
// Time is pixels in, SVG text out: no file reading or picture decoding. For
// black and white it is the whole command, since Potrace reports nothing less.
// A tool stops early once it has used its seconds, but never before 5 runs.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { cpus, release } from 'node:os'
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
const { initWasm, Resvg } = await import('@resvg/resvg-wasm')
await initWasm(readFileSync(createRequire(import.meta.url).resolve('@resvg/resvg-wasm/index_bg.wasm')))
const env = process.env, RUNS = +(env.RUNS || 20), SECONDS = +(env.SECONDS || 60), dir = env.PICTURES || 'pictures', out = 'race-out'
mkdirSync(out, { recursive: true })
const run = (cmd, args, extra = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', env: { ...env, ...extra }, maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr}`); return r }
const repeat = async (once) => { const t = []; let sum = 0; while (t.length < RUNS && (t.length < 5 || sum < SECONDS * 1000)) { t.push(await once()); sum += t.at(-1) } return t }
const whole = (cmd, args) => () => { const s = performance.now(); run(cmd, args); return performance.now() - s }
const blood = env.PINCHER || 'pincher'
const pincher = (threads) => (png, svg) => repeat(() => +run(blood, [png, '-o', svg, '-c', '96', '--time'], threads ? { BLOOD_THREADS: threads } : {}).stderr.match(/trace ([\d.]+) ms/)[1])
const python = (env.PYTHON || 'python3').split(' ')
const vtracer = (preset) => (png, svg) => run(python[0], [...python.slice(1), 'vtracer_run.py', png, svg, RUNS, SECONDS, preset]).stdout.trim().split('\n').map(Number)
const tools = { 'Pincher, all threads': pincher(''), 'Pincher, one thread': pincher('1'), 'vtracer 1.1.0, default': vtracer('default'), 'vtracer 1.1.0, finest': vtracer('finest') }
if (env.CRABHIVE) {
  const { tracePlate } = await import(env.CRABHIVE)
  tools['CRABHIVE (JavaScript)'] = async (png, svg, px) => {
    let r
    const t = await repeat(async () => { const s = performance.now(); r = await tracePlate(px, { plates: 96 }); return performance.now() - s })
    writeFileSync(svg, r.svg); return t
  }
}

const plain = { 'Pincher, 2 colours': (png, svg) => repeat(whole(blood, [png, '-o', svg, '-c', '2'])) }
if (env.POTRACE) plain['Potrace 1.16'] = (png, svg, px) => {
  const row = Math.ceil(px.width / 8), bits = Buffer.alloc(row * px.height)
  for (let i = 0; i < px.width * px.height; i++) if (px.data[i * 4] < 128) { const x = i % px.width; bits[Math.floor(i / px.width) * row + (x >> 3)] |= 128 >> (x & 7) }
  writeFileSync(`${svg}.pbm`, Buffer.concat([Buffer.from(`P4\n${px.width} ${px.height}\n`), bits]))
  return repeat(whole(env.POTRACE, ['-s', '-o', svg, `${svg}.pbm`]))
}

const linear = Float64Array.from({ length: 256 }, (_, i) => (i / 255 > 0.04045 ? ((i / 255 + 0.055) / 1.055) ** 2.4 : i / 255 / 12.92))
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
const lab = (d, i) => { const r = linear[d[i]], g = linear[d[i + 1]], b = linear[d[i + 2]], y = f(r * 0.2126 + g * 0.7152 + b * 0.0722); return [116 * y - 16, 500 * (f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047) - y), 200 * (y - f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883))] }
const judge = (px, svg) => {
  const d = new Resvg(svg, { fitTo: { mode: 'width', value: px.width } }).render().pixels
  let sum = 0, near = 0; const n = px.width * px.height
  // Whatever a drawing leaves empty is seen against white.
  for (let i = 0; i < n * 4; i += 4) for (let k = 0; k < 3; k++) d[i + k] += 255 - d[i + 3]
  for (let i = 0; i < n * 4; i += 4) { const a = lab(px.data, i), b = lab(d, i), e = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); sum += e; if (e <= 2.3) near++ }
  return { off: sum / n, same: (near / n) * 100 }
}

const part = env.PICTURE || env.TOOL, saved = `${out}/results.json`
const kept = part && existsSync(saved) ? JSON.parse(readFileSync(saved, 'utf8')) : { rows: [] }, rows = kept.rows.map((r) => ({ date: kept.date, ...r }))
const date = new Date().toISOString().slice(0, 10)
const names = readdirSync(dir).filter((n) => n.endsWith('.png')).map((n) => n.slice(0, -4))
for (const name of names) {
  if (env.PICTURE && name !== env.PICTURE) continue
  const png = `${dir}/${name}.png`, head = readFileSync(png), px = { width: head.readUInt32BE(16), height: head.readUInt32BE(20), data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) }
  for (const [tool, go] of Object.entries(name === 'stamp' ? plain : tools)) {
    if (env.TOOL && tool !== env.TOOL) continue
    const file = `${out}/${name}-${tool.replace(/\W+/g, '-')}.svg`, t = (await go(png, file, px)).sort((a, b) => a - b), svg = readFileSync(file, 'utf8')
    const row = { date, picture: name, size: `${px.width}x${px.height}`, tool, ms: t[t.length >> 1], fastest: t[0], slowest: t.at(-1), runs: t.length, ...judge(px, svg), kB: svg.length / 1000, shapes: (svg.match(/<path/g) || []).length }
    if (name === 'stamp') row.timed = 'whole command'
    const old = rows.findIndex((r) => r.picture === name && r.tool === tool)
    if (old < 0) rows.push(row); else rows[old] = row
    console.log(`${name.padEnd(8)} ${tool.padEnd(24)} ${row.ms.toFixed(1).padStart(8)} ms (${t[0].toFixed(1)} to ${t.at(-1).toFixed(1)})  off by ${row.off.toFixed(2)}  unnoticeable ${row.same.toFixed(1)}%  ${row.kB.toFixed(0)} kB  ${row.shapes} shapes`)
  }
}
const machine = `${cpus()[0].model.trim()}, ${cpus().length} threads, Linux ${release()}`
const order = [...Object.keys(tools), ...Object.keys(plain)]
rows.sort((a, b) => names.indexOf(a.picture) - names.indexOf(b.picture) || order.indexOf(a.tool) - order.indexOf(b.tool))
writeFileSync(saved, JSON.stringify({ machine, date, rows }, null, 1))

// The same numbers as tables, for reading.
const ms = (v) => (v < 100 ? v.toFixed(1) : Math.round(v).toLocaleString('en-US')), kB = (v) => (v < 1000 ? `${Math.round(v)} kB` : `${(v / 1000).toFixed(1)} MB`)
let md = `# Results\n\nOn ${machine}.\n`
for (const p of new Set(rows.map((r) => r.picture))) {
  const own = rows.filter((r) => r.picture === p)
  md += `\n## ${p}, ${own[0].size}${own[0].timed ? ` (${own[0].timed})` : ''}, ${[...new Set(own.map((r) => r.date))].join(' and ')}\n\n| Tool | Time, ms | Fastest to slowest | Runs | Colour error | Looks the same | File | Shapes |\n|---|--:|--:|--:|--:|--:|--:|--:|\n`
  for (const r of own) md += `| ${r.tool} | ${ms(r.ms)} | ${ms(r.fastest)} to ${ms(r.slowest)} | ${r.runs} | ${r.off.toFixed(2)} | ${r.same.toFixed(1)}% | ${kB(r.kB)} | ${r.shapes.toLocaleString('en-US')} |\n`
}
writeFileSync(`${out}/results.md`, md)
