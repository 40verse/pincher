// node bench/race.mjs : times every tracer on the same pictures, then judges
// each SVG by drawing it with resvg and comparing with the original.
//   RUNS=20  PINCHER=path  PYTHON="python3"  PICTURES=folder
//   CRABHIVE=path/to/mod.js adds CRABHIVE's own tracer, which is not public.
// Time is pixels in, SVG text out: no file reading or picture decoding.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { cpus, release } from 'node:os'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
const { initWasm, Resvg } = await import('@resvg/resvg-wasm')
await initWasm(readFileSync(createRequire(import.meta.url).resolve('@resvg/resvg-wasm/index_bg.wasm')))
const env = process.env, RUNS = +(env.RUNS || 20), dir = env.PICTURES || 'pictures', out = 'race-out'
mkdirSync(out, { recursive: true })
const run = (cmd, args, extra = {}) => { const r = spawnSync(cmd, args, { encoding: 'utf8', env: { ...env, ...extra }, maxBuffer: 1 << 28 }); if (r.status !== 0) throw new Error(`${cmd}: ${r.stderr}`); return r }
const pincher = (threads) => (png, svg) => Array.from({ length: RUNS }, () => +run(env.PINCHER || 'pincher', [png, '-o', svg, '-c', '96', '--time'], threads ? { BLOOD_THREADS: threads } : {}).stderr.match(/trace ([\d.]+) ms/)[1])
const python = (env.PYTHON || 'python3').split(' ')
const vtracer = (preset) => (png, svg) => run(python[0], [...python.slice(1), 'vtracer_run.py', png, svg, RUNS, preset]).stdout.trim().split('\n').map(Number)
const tools = { 'Pincher, all threads': pincher(''), 'Pincher, one thread': pincher('1'), 'vtracer 1.1.0, default': vtracer('default'), 'vtracer 1.1.0, finest': vtracer('finest') }
if (env.CRABHIVE) {
  const { tracePlate } = await import(env.CRABHIVE)
  tools['CRABHIVE (JavaScript)'] = async (png, svg, px) => {
    const t = []; let r
    for (let i = 0; i < RUNS; i++) { const s = performance.now(); r = await tracePlate(px, { plates: 96 }); t.push(performance.now() - s) }
    writeFileSync(svg, r.svg); return t
  }
}

const linear = Float64Array.from({ length: 256 }, (_, i) => (i / 255 > 0.04045 ? ((i / 255 + 0.055) / 1.055) ** 2.4 : i / 255 / 12.92))
const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
const lab = (d, i) => { const r = linear[d[i]], g = linear[d[i + 1]], b = linear[d[i + 2]], y = f(r * 0.2126 + g * 0.7152 + b * 0.0722); return [116 * y - 16, 500 * (f((r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047) - y), 200 * (y - f((r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883))] }
const judge = (px, svg) => {
  const d = new Resvg(svg, { fitTo: { mode: 'width', value: px.width } }).render().pixels
  let sum = 0, near = 0; const n = px.width * px.height
  for (let i = 0; i < n * 4; i += 4) { const a = lab(px.data, i), b = lab(d, i), e = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); sum += e; if (e <= 2.3) near++ }
  return { off: sum / n, same: (near / n) * 100 }
}

const rows = []
for (const name of readdirSync(dir).filter((n) => n.endsWith('.png')).map((n) => n.slice(0, -4))) {
  const png = `${dir}/${name}.png`, head = readFileSync(png), px = { width: head.readUInt32BE(16), height: head.readUInt32BE(20), data: new Uint8ClampedArray(readFileSync(`${dir}/${name}.rgba`)) }
  for (const [tool, go] of Object.entries(tools)) {
    const file = `${out}/${name}-${tool.replace(/\W+/g, '-')}.svg`, t = (await go(png, file, px)).sort((a, b) => a - b), svg = readFileSync(file, 'utf8')
    const row = { picture: name, size: `${px.width}x${px.height}`, tool, ms: t[t.length >> 1], fastest: t[0], slowest: t.at(-1), runs: t.length, ...judge(px, svg), kB: svg.length / 1000, shapes: (svg.match(/<path/g) || []).length }
    rows.push(row)
    console.log(`${name.padEnd(8)} ${tool.padEnd(24)} ${row.ms.toFixed(1).padStart(8)} ms (${t[0].toFixed(1)} to ${t.at(-1).toFixed(1)})  off by ${row.off.toFixed(2)}  unnoticeable ${row.same.toFixed(1)}%  ${row.kB.toFixed(0)} kB  ${row.shapes} shapes`)
  }
}
writeFileSync(`${out}/results.json`, JSON.stringify({ machine: `${cpus()[0].model}, ${cpus().length} threads, Linux ${release()}`, date: new Date().toISOString().slice(0, 10), rows }, null, 1))
