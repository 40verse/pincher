// node recolor.mjs in.svg out.svg from to : moves one family of colours in an SVG to another
// Only the colour values in the file change. Every line and every other colour stays as it was.
// Example: node recolor.mjs art/portrait-crisp.svg red.svg '#f87911' '#a90c17'
// A grey, black or white belongs to no family, so only that exact colour changes.
import { readFileSync, writeFileSync } from 'node:fs'
const [, , input, output, ...pair] = process.argv
if (pair.length !== 2 || !pair.every((hex) => /^#[0-9a-f]{6}$/i.test(hex))) {
  console.error(`usage: node recolor.mjs in.svg out.svg '#f87911' '#a90c17'\nBoth colours are a # and six digits or letters from a to f.${pair.length ? ` Got: ${pair.join(' ')}` : ''}`)
  process.exit(2)
}
const [from, to] = pair.map((hex) => hex.toLowerCase())
const light = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
const dark = (v) => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)))
// To lightness, strength and hue in the Oklab colour space, and back.
const split = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => light(parseInt(hex.slice(i, i + 2), 16)))
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const x = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, y = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, Math.hypot(x, y), Math.atan2(y, x)]
}
const join = ([L, c, h]) => {
  const x = c * Math.cos(h), y = c * Math.sin(h)
  const l = (L + 0.3963377774 * x + 0.2158037573 * y) ** 3, m = (L - 0.1055613458 * x - 0.0638541728 * y) ** 3, s = (L - 0.0894841775 * x - 1.291485548 * y) ** 3
  return '#' + [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s].map((v) => dark(v).toString(16).padStart(2, '0')).join('')
}
const step = (v, a, b) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t) }
const a = split(from), b = split(to), seen = new Map()
// Too close to grey to have a hue of its own.
const grey = a[1] < 0.05
const move = (hex) => {
  if (grey) return hex === from ? to : hex
  const [L, c, h] = split(hex)
  const turn = Math.atan2(Math.sin(h - a[2]), Math.cos(h - a[2]))
  // How much a colour belongs to the family: near it in hue, and not close to grey.
  const w = (1 - step(Math.abs(turn), 0.55, 0.85)) * step(c, 0.015, 0.05)
  return w === 0 ? hex : join([L * (1 + w * (b[0] / a[0] - 1)), c * (1 + w * (b[1] / a[1] - 1)), h + w * (b[2] - a[2] - turn * 0.6)])
}
let all = 0, moved = 0
writeFileSync(output, readFileSync(input, 'utf8').replace(/#[0-9a-f]{6}\b/gi, (was) => {
  const hex = was.toLowerCase()
  if (!seen.has(hex)) seen.set(hex, move(hex))
  all++
  if (seen.get(hex) === hex) return was
  moved++
  return seen.get(hex)
}))
console.log(`${output}: ${moved} of ${all} colour values changed`)
