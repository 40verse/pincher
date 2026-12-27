// node bench/pictures.mjs folder : gets the test pictures ready.
// Eleven are drawn here from seeded maths. Three are real ones, kept in `real`.
// The ones in `clear` have see-through parts. They check outlines, and take no
// part in the race.
import { deflateSync, inflateSync, crc32 } from 'node:zlib'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const out = process.argv[2] || 'pictures'
mkdirSync(`${out}/clear`, { recursive: true })

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
const rand = (s) => () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return (t ^ (t >>> 14)) >>> 0 }
const unit = (r) => () => r() / 4294967296
const hash = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 974711) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296 }
const noise = (x, y, s) => {
  const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g)
  return (hash(i, j, s) * (1 - u) + hash(i + 1, j, s) * u) * (1 - v) + (hash(i, j + 1, s) * (1 - u) + hash(i + 1, j + 1, s) * u) * v
}
const cloud = (x, y, s, n = 5) => { let t = 0, a = 0.5; for (let k = 0; k < n; k++, a /= 2, x *= 2, y *= 2) t += a * noise(x, y, s + k); return t }
const segment = (x, y, [ax, ay, bx, by]) => { const dx = bx - ax, dy = by - ay, t = clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)); return Math.hypot(x - ax - t * dx, y - ay - t * dy) }

function save(name, w, h, pixel) {
  const many = pixel(0, 0).length, raw = Buffer.alloc((w * many + 1) * h)
  for (let y = 0, q = 0; y < h; y++) { q++; for (let x = 0; x < w; x++) for (const c of pixel(x, y)) raw[q++] = clamp(Math.round(c), 0, 255) }
  const chunk = (type, data) => { const b = Buffer.concat([Buffer.from(type), data]), n = Buffer.alloc(4), c = Buffer.alloc(4); n.writeUInt32BE(data.length); c.writeUInt32BE(crc32(b)); return Buffer.concat([n, b, c]) }
  const head = Buffer.alloc(13); head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4); head[8] = 8; head[9] = many === 4 ? 6 : 2
  writeFileSync(`${out}/${name}.png`, Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 6 })), chunk('IEND', Buffer.alloc(0))]))
  const rgba = Buffer.alloc(w * h * 4, 255)
  for (let y = 0, q = 0; y < h; y++) { q++; for (let x = 0; x < w; x++, q += many) raw.copy(rgba, (y * w + x) * 4, q, q + many) }
  writeFileSync(`${out}/${name}.rgba`, rgba)
  console.log(`${name}.png ${w}x${h}`)
}

// Reads one of the real pictures, and gives its size and the colour at a spot.
// Each byte of a PNG is stored as the step from the bytes left, above, or both.
function real(name) {
  const b = readFileSync(new URL(`real/${name}.png`, import.meta.url)), w = b.readUInt32BE(16), h = b.readUInt32BE(20), many = b[25] === 6 ? 4 : 3, row = w * many, parts = []
  if (b[24] !== 8 || (b[25] !== 2 && b[25] !== 6) || b[28]) throw new Error(`${name}.png is not a plain 8-bit colour PNG`)
  for (let i = 8, n; i < b.length; i += 12 + n) { n = b.readUInt32BE(i); if (b.toString('latin1', i + 4, i + 8) === 'IDAT') parts.push(b.subarray(i + 8, i + 8 + n)) }
  const raw = inflateSync(Buffer.concat(parts)), px = Buffer.alloc(row * h)
  for (let y = 0; y < h; y++) for (let x = 0, how = raw[y * (row + 1)]; x < row; x++) {
    const at = y * row + x, l = x < many ? 0 : px[at - many], u = y ? px[at - row] : 0, c = y && x >= many ? px[at - row - many] : 0
    const p = l + u - c, dl = Math.abs(p - l), du = Math.abs(p - u), dc = Math.abs(p - c)
    px[at] = raw[at + y + 1] + [0, l, u, (l + u) >> 1, dl <= du && dl <= dc ? l : du <= dc ? u : c][how]
  }
  return [w, h, (x, y) => px.subarray((y * w + x) * many, (y * w + x + 1) * many)]
}

// CRABHIVE's app icon as it ships, and a portrait full of fine hair.
save('icon', ...real('icon'))
save('portrait', ...real('portrait'))

// Flat shapes with soft edges, as a logo would have.
save('badge', 1200, 1200, (x, y) => {
  const d = Math.hypot(x - 600, y - 600), a = Math.atan2(y - 600, x - 600)
  let c = [246, 241, 232]
  c = mix(c, [188, 24, 38], clamp(520 + 26 * Math.cos(a * 12) - d + 0.5))
  c = mix(c, [246, 241, 232], clamp(430 - d + 0.5))
  c = mix(c, [27, 31, 46], clamp(405 - d + 0.5))
  c = mix(c, [240, 176, 52], clamp(150 + 120 * Math.abs(Math.cos(a * 2.5)) - d + 0.5))
  return mix(c, [27, 31, 46], clamp(70 - d + 0.5))
})

// Pen strokes on paper: thousands of thin edges.
const pen = unit(rand(41)), strokes = Array.from({ length: 420 }, () => { const x = pen() * 1200, y = pen() * 900, a = pen() * 6.3, l = 40 + pen() * 260; return [x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 0.6 + pen() * 2.4] })
const cells = Array.from({ length: 24 * 18 }, (_, k) => { const cx = (k % 24) * 50 + 25, cy = Math.floor(k / 24) * 50 + 25; return strokes.filter((s) => segment(cx, cy, s) < 40) })
save('ink', 1200, 900, (x, y) => {
  let c = mix([250, 246, 236], [226, 214, 192], cloud(x / 180, y / 180, 9))
  for (const s of cells[Math.floor(y / 50) * 24 + Math.floor(x / 50)]) c = mix(c, [24, 26, 38], 0.92 * clamp(s[4] - segment(x, y, s) + 0.5))
  return c
})

// Smooth light and scattered points: blends beside tiny detail.
const sky = unit(rand(77)), lamps = Array.from({ length: 7 }, () => [sky() * 1400, sky() * 1000, 120 + sky() * 200, [30 + sky() * 170, 30 + sky() * 90, 60 + sky() * 170]])
save('glow', 1400, 1000, (x, y) => {
  let c = [9, 8, 18]
  for (const [lx, ly, r, k] of lamps) { const f = Math.exp(-((x - lx) ** 2 + (y - ly) ** 2) / (r * r)); c = c.map((v, i) => v + k[i] * f) }
  const gx = Math.floor(x / 14), gy = Math.floor(y / 14)
  if (hash(gx, gy, 5) > 0.72) { const r = 0.7 + hash(gx, gy, 8) * 2.2; c = mix(c, [240, 236, 255], clamp(r - Math.hypot(x - gx * 14 - 3 - hash(gx, gy, 6) * 8, y - gy * 14 - 3 - hash(gx, gy, 7) * 8) + 0.5)) }
  return c
})

// A landscape with haze, texture and grain, standing in for a photograph.
save('valley', 1600, 1067, (x, y) => {
  let c = mix([92, 132, 186], [244, 206, 168], clamp(y / 640))
  c = mix(c, [255, 246, 226], 0.8 * Math.exp(-((x - 1120) ** 2 + (y - 330) ** 2) / 9000))
  c = mix(c, [250, 240, 236], 0.55 * clamp(cloud(x / 260, y / 90, 3) * 2.6 - 1.2))
  for (let k = 0; k < 5; k++) {
    const top = 380 + k * 120 - (210 - k * 26) * cloud(x / (330 - k * 40), k * 7, 20 + k) + 40
    const rock = mix(mix([120, 134, 160], [30, 52, 38], k / 4), [18, 26, 20], 0.7 * cloud(x / 26, y / 20, 50 + k) * (k + 1) / 5)
    c = mix(c, rock, clamp(y - top + 0.5))
  }
  const grain = (hash(x, y, 99) - 0.5) * 9
  return c.map((v) => v + grain)
})

// Heavy grain over bold shapes: the hardest case, nearly every pixel differs.
const bold = unit(rand(19)), discs = Array.from({ length: 46 }, () => [bold() * 768, bold() * 1152, 24 + bold() * 150, [bold() * 255, bold() * 255, bold() * 255]])
save('poster', 768, 1152, (x, y) => {
  let c = mix([214, 74, 52], [36, 28, 84], y / 1152)
  for (const [cx, cy, r, k] of discs) c = mix(c, k, 0.85 * clamp(r - Math.hypot(x - cx, y - cy) + 0.5))
  return c.map((v, i) => v + (hash(x, y, 200 + i) - 0.5) * 44)
})

// Black on white with no greys at all, as a rubber stamp would print.
save('stamp', 1200, 1200, (x, y) => {
  const d = Math.hypot(x - 600, y - 600), a = Math.atan2(y - 600, x - 600)
  const ring = d < 560 && d > 500 + 14 * Math.cos(a * 30), leaf = d < 470 && cloud(x / 120, y / 120, 31) > 0.5, eye = Math.hypot(x - 600, y - 520) < 90
  return ring || (leaf && !eye) || Math.hypot(x - 600, y - 520) < 55 ? [0, 0, 0] : [255, 255, 255]
})

// CRABHIVE's crab with nothing behind it: 48 tiles, and gaps of a few pixels.
save('clear/crab', ...real('crab'))

// More see-through pictures: a small square and its opposite, two shapes with a slot
// two pixels wide between them, nothing at all, and a logo with soft outlines.
const none = [0, 0, 0, 0], brick = [200, 30, 30, 255], ocean = [30, 40, 200, 255]
const middle = (x, y) => x >= 6 && x < 10 && y >= 6 && y < 10
save('clear/square', 16, 16, (x, y) => (middle(x, y) ? brick : none))
save('clear/cutout', 16, 16, (x, y) => (middle(x, y) ? none : brick))
save('clear/slot', 40, 40, (x) => (x < 19 ? brick : x < 21 ? none : ocean))
save('clear/nothing', 16, 16, () => none)
save('clear/logo', 600, 600, (x, y) => {
  const d = Math.hypot(x - 300, y - 300), a = Math.atan2(y - 300, x - 300)
  const ring = clamp(280 - d + 0.5) * clamp(d - 205 + 0.5), star = clamp(110 + 60 * Math.cos(a * 5) - d + 0.5)
  const c = star > 0 ? mix([240, 176, 52], [27, 31, 46], clamp(48 - d + 0.5)) : mix([188, 24, 38], [27, 31, 46], clamp((x - y) * 0.7 + 0.5))
  return [...c, 255 * Math.max(ring, star)]
})
