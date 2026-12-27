// node art.mjs out pictures portrait : draws the ad's own artwork and alphabet as pictures, ready for Pincher to trace
import { mkdirSync, writeFileSync } from 'node:fs'
const { default: sharp } = await import(process.env.SHARP || 'sharp')
const out = process.argv[2] || 'art'
mkdirSync(out, { recursive: true })
const png = (name, w, h, body, extra) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${extra || `0 0 ${w} ${h}`}">${body}</svg>`)).png().toFile(`${out}/${name}.png`)

// The alphabet: heavy, narrow, every outer corner clipped like a shell. A
// glyph is black pieces and white cuts, laid down in order. `H` is the height,
// so the tall face keeps its bar thickness instead of being stretched.
const S = 150, B = 130, W = 430
const glyphs = (H) => {
  const M = H / 2, c = 62, k = 26
  const oct = (x0, y0, x1, y1, tl, tr, br, bl) => [[x0 + tl, y0], [x1 - tr, y0], [x1, y0 + tr], [x1, y1 - br], [x1 - br, y1], [x0 + bl, y1], [x0, y1 - bl], [x0, y0 + tl]]
  const box = (x0, y0, x1, y1) => oct(x0, y0, x1, y1, 0, 0, 0, 0)
  const on = (p) => ['#000', p], off = (p) => ['#fff', p]
  const flip = (w, p) => p.map(([x, y]) => [w - x, H - y])
  const O = [on(oct(0, 0, W, H, c, c, c, c)), off(oct(S, B, W - S, H - B, k, k, k, k))]
  const bite = [[S, B + k], [S + k, B], [W - S - k, B], [W - S, B + k], [W - S, B + 115], [W, B + 115], [W, M - 22], [W - 48, M - 70], [S + 34, M - 70], [S, M - 104]]
  const g = {
    A: [W, [on(oct(0, 0, W, H, c, c, 0, 0)), off(oct(S, B, W - S, M + 10, k, k, 0, 0)), off(box(S, M + 10 + B, W - S, H + 9))]],
    B: [W, [on(oct(0, 0, W, H, 0, c, c, 0)), off([[W, M - 62], [W, M + 62], [W - 46, M]]), off(oct(S, B, W - S, M - B / 2, 0, k, k, 0)), off(oct(S, M + B / 2, W - S, H - B, 0, k, k, 0))]],
    C: [W, [...O, off(box(W - S - 1, M - 92, W, M + 92))]],
    D: [W, [on(oct(0, 0, W, H, 0, c, c, 0)), off(oct(S, B, W - S, H - B, 0, k, k, 0))]],
    E: [385, [on(box(0, 0, 385, H)), off(box(S, B, 420, M - B / 2)), off(box(S, M + B / 2, 420, H - B)), off(box(345, M - B, 420, M + B))]],
    F: [375, [on(box(0, 0, 375, H)), off(box(S, B, 410, M - B / 2)), off(box(S, M + B / 2, 410, H + 9)), off(box(340, M - B, 410, M + B))]],
    G: [W, [...O, off(box(W - S - 1, B + 115, W, M - 40)), on(box(W / 2 + 10, M - 40, W, M - 40 + B)), off(box(W / 2 + 10, M - 40 + B, W - S, M + B + 20))]],
    H: [W, [on(box(0, 0, S, H)), on(box(W - S, 0, W, H)), on(box(0, M - B / 2, W, M + B / 2))]],
    I: [S, [on(box(0, 0, S, H))]],
    J: [400, [on(oct(0, 0, 400, H, 0, 0, c, c)), off(box(0, 0, 400 - S, H - 270)), off(oct(S, H - 271, 400 - S, H - B, 0, 0, k, k))]],
    K: [450, [on(box(0, 0, S, H)), on([[290, 0], [450, 0], [300, M - 20], [450, H], [288, H], [S, M + 90], [S, M - 60]])]],
    L: [365, [on(box(0, 0, 365, H)), off(box(S, -9, 400, H - B))]],
    M: [600, [on(box(0, 0, 600, H)), off([[S, H + 9], [S, 250], [235, H + 9]]), off([[600 - S, H + 9], [600 - S, 250], [365, H + 9]]), off([[222, -9], [378, -9], [300, H * 0.42]])]],
    N: [460, [on(box(0, 0, 460, H)), off([[S, H + 9], [S, H * 0.42], [306, H + 9]]), off([[460 - S, -9], [460 - S, H * 0.58], [154, -9]])]],
    O: [W, O],
    P: [W, [on(oct(0, 0, W, M + 75, 0, c, c, 0)), on(box(0, 0, S, H)), off(oct(S, B, W - S, M + 75 - B, 0, k, k, 0))]],
    Q: [W, [...O, on([[W / 2 - 10, H - 210], [W / 2 + 110, H - 210], [W + 30, H + 60], [W - 100, H + 60]])]],
    R: [W, [on(oct(0, 0, W, M + 75, 0, c, 40, 0)), on(box(0, 0, S, H)), on([[S, M], [W - 70, M + 30], [W, M + 110], [W, H], [W - S, H], [W - S, M + 130], [W - S - 50, M + 75], [S, M + 75]]), off(oct(S, B, W - S, M + 75 - B, 0, k, k, 0))]],
    S: [W, [on(oct(0, 0, W, H, c, c, c, c)), off(bite), off(flip(W, bite))]],
    T: [410, [on(box(0, 0, 410, B)), on(box(130, 0, 280, H))]],
    U: [W, [on(oct(0, 0, W, H, 0, 0, c, c)), off(oct(S, -9, W - S, H - B, 0, 0, k, k))]],
    V: [460, [on([[0, 0], [152, 0], [230, H * 0.7], [308, 0], [460, 0], [318, H], [142, H]])]],
    W: [650, [on([[0, 0], [146, 0], [190, H * 0.66], [255, H * 0.1], [395, H * 0.1], [460, H * 0.66], [504, 0], [650, 0], [540, H], [392, H], [325, H * 0.48], [258, H], [110, H]])]],
    X: [460, [on([[0, 0], [158, 0], [230, H * 0.28], [302, 0], [460, 0], [320, M], [460, H], [302, H], [230, H * 0.72], [158, H], [0, H], [140, M]])]],
    Y: [450, [on([[0, 0], [154, 0], [225, H * 0.33], [296, 0], [450, 0], [300, M + 60], [300, H], [150, H], [150, M + 60]])]],
    Z: [410, [on([[0, 0], [410, 0], [410, B + 40], [172, H - B], [410, H - B], [410, H], [0, H], [0, H - B - 40], [238, B], [0, B]])]],
    0: [W, [...O, on(box(W / 2 - 32, M - 90, W / 2 + 32, M + 90))]],
    1: [280, [on([[130, 0], [280, 0], [280, H], [130, H], [130, 190], [0, 190], [0, 105], [60, 90]])]],
    2: [W, [on(oct(0, 0, W, H, c, c, 0, 0)), off([[0, B + 130], [S, B + 130], [S, B + k], [S + k, B], [W - S - k, B], [W - S, B + k], [W - S, M - 90], [0, H - 190]]), off([[W, M - 20], [W, H - B], [178, H - B]])]],
    3: [W, [on(oct(0, 0, W, H, c, c, c, c)), off([[0, B + 105], [S, B + 105], [S, B], [W - S - k, B], [W - S, B + k], [W - S, M - B / 2 - k], [W - S - k, M - B / 2], [170, M - B / 2], [170, M + B / 2], [W - S - k, M + B / 2], [W - S, M + B / 2 + k], [W - S, H - B - k], [W - S - k, H - B], [S, H - B], [S, H - B - 105], [0, H - B - 105]]), off([[W, M - 56], [W, M + 56], [W - 42, M]])]],
    4: [450, [on([[180, 0], [330, 0], [170, H * 0.6], [250, H * 0.6], [250, H * 0.4], [400, H * 0.4], [400, H * 0.6], [450, H * 0.6], [450, H * 0.6 + B], [400, H * 0.6 + B], [400, H], [250, H], [250, H * 0.6 + B], [0, H * 0.6 + B], [0, H * 0.58]])]],
    5: [W, [on(oct(0, 0, W, H, 0, 0, c, c)), off([[S, B], [W, B], [W, M - 40 + 0], [W - 60, M - 100], [S, M - 100]]), off([[0, M + 30], [W - S - k, M + 30], [W - S, M + 30 + k], [W - S, H - B - k], [W - S - k, H - B], [S, H - B], [S, H - B - 100], [0, H - B - 100]])]],
    6: [W, [...O, off(box(W - S - 1, B + 105, W, M - 90)), on([[0, M - 90], [W - 60, M - 90], [W, M - 30], [W, M + 60], [0, M + 60]]), off(oct(S, M + 40, W - S, H - B, k, k, k, k))]],
    7: [410, [on([[0, 0], [410, 0], [410, 170], [245, H], [85, H], [248, B], [0, B]])]],
    8: [W, [on(oct(0, 0, W, H, c, c, c, c)), off([[W, M - 56], [W, M + 56], [W - 42, M]]), off([[0, M - 56], [0, M + 56], [42, M]]), off(oct(S, B, W - S, M - B / 2, k, k, k, k)), off(oct(S, M + B / 2, W - S, H - B, k, k, k, k))]],
    9: [W, []],
    '.': [S, [on(oct(0, H - S, S, H, 30, 30, 30, 30))]],
    ',': [S, [on([[0, H - S], [S, H - S], [S, H], [60, H + 110], [0, H + 110], [40, H]])]],
    '-': [250, [on(box(0, M - B / 2, 250, M + B / 2))]],
    "'": [S, [on([[0, 0], [S, 0], [S - 30, 250], [30, 250]])]],
    ':': [S, [on(oct(0, H - S, S, H, 30, 30, 30, 30)), on(oct(0, M - S - 30, S, M - 30, 30, 30, 30, 30))]],
    '/': [380, [on([[230, 0], [380, 0], [150, H], [0, H]])]],
    '*': [430, [on([[0, M + 5], [105, M - 100], [215, M + 10], [325, M - 100], [430, M + 5], [320, M + 115], [430, M + 225], [325, M + 330], [215, M + 220], [105, M + 330], [0, M + 225], [110, M + 115]])]],
    // The C of the name: a shell that opens to the right, and its two fingers.
    '<': [520, [on([[0, M], [0, 95], [95, 0], [360, 0], [505, 145], [520, M * 0.5], [462, M - 75], [404, M * 0.78], [436, M * 0.73], [366, M * 0.62], [420, M * 0.57], [352, M * 0.46], [408, M * 0.41], [350, M * 0.31], [350, 176], [304, B], [196, B], [S, 176], [S, M]])]],
    '>': [520, []],
  }
  g['9'][1] = g['6'][1].map(([ink, p]) => [ink, flip(W, p)])
  g['>'][1] = g['<'][1].map(([ink, p]) => [ink, p.map(([x, y]) => [x, H - y])])
  return g
}
for (const [face, H] of [['wide', 800], ['tall', 1700]]) {
  const g = glyphs(H), z = 0.3, cw = 220, ch = Math.round((H + 200) * z), cols = 12, names = Object.keys(g).sort()
  let body = '<rect width="100%" height="100%" fill="#fff"/>', list = `${H} ${z} ${cw} ${ch} ${cols}\n`
  names.forEach((n, i) => {
    const [w, parts] = g[n]
    // Each cut stays inside its own glyph's box.
    body += `<svg x="${(i % cols) * cw + 6}" y="${Math.floor(i / cols) * ch + 20}" width="${w * z + 12}" height="${ch - 24}" viewBox="0 0 ${w + 40} ${(ch - 24) / z}">${parts.map(([ink, p]) => `<path fill="${ink}" d="M${p.map((q) => q.map((v) => +v.toFixed(2)).join(' ')).join('L')}Z"/>`).join('')}</svg>`
    list += `${n} ${w}\n`
  })
  await png(`letters-${face}`, cols * cw, Math.ceil(names.length / cols) * ch, body)
  writeFileSync(`${out}/letters-${face}.txt`, list)
}

// The claw, on a 1000 by 1000 patch in the middle of a 2000 square.
const red = '#d3182f', dark = '#8d0f23', deep = '#4b0713', lit = '#f2504a', hot = '#ffab8c', bone = '#f5e8d2', night = '#140a0b'
const palm = `
<path fill="${night}" d="M400 1005C350 950 262 905 214 806C150 676 154 548 198 430C240 312 318 170 500 52C492 178 470 240 446 300L472 318L436 352L466 380L430 420L462 452L436 498C446 532 480 548 520 540L604 506C700 548 762 640 750 748C738 862 660 950 600 1005Z"/>
<path fill="${red}" d="M418 985C372 936 288 892 240 796C180 672 184 556 226 440C262 334 330 210 468 104C458 190 440 244 416 300L438 320L406 350L434 380L402 420L430 452L408 500C420 552 470 576 526 566L604 536C680 574 730 648 720 744C708 850 640 934 584 985Z"/>
<path fill="${dark}" d="M418 985C372 936 288 892 240 796C184 680 182 570 214 474C216 610 262 726 350 806C440 886 560 900 690 838C660 904 620 952 584 985Z"/>
<path fill="${deep}" d="M418 985C384 948 326 912 280 856C360 920 480 950 640 924C622 950 602 968 584 985Z"/>
<path fill="${lit}" d="M262 470C286 372 342 256 432 158C404 268 352 340 330 430C318 482 322 530 340 584C286 566 258 526 262 470Z"/>
<path fill="${hot}" d="M284 448C304 372 344 292 394 226C372 300 330 356 314 424C308 450 308 478 312 500C290 492 280 474 284 448Z"/>
<path fill="${lit}" d="M470 640C540 604 640 606 676 700C640 668 560 660 500 690C470 700 452 660 470 640Z"/>
<circle cx="400" cy="690" r="20" fill="${dark}"/><circle cx="460" cy="762" r="14" fill="${dark}"/><circle cx="352" cy="628" r="12" fill="${dark}"/><circle cx="560" cy="758" r="17" fill="${dark}"/>
<path fill="${bone}" d="M416 300L438 320L406 350ZM406 350L434 380L402 420ZM402 420L430 452L408 500Z"/>
<path fill="${bone}" d="M468 104C450 118 432 134 416 150C432 154 446 156 460 156C464 140 466 122 468 104Z"/>
<path fill="${night}" d="M384 1020L620 1020C700 1090 742 1180 748 1700L268 1700C274 1180 312 1090 384 1020Z"/>
<path fill="${red}" d="M402 1040L602 1040C672 1100 712 1190 718 1700L298 1700C304 1190 340 1100 402 1040Z"/>
<path fill="${dark}" d="M500 1040L602 1040C672 1100 712 1190 718 1700L540 1700C570 1220 552 1120 500 1040Z"/>
<path fill="${lit}" d="M402 1046L450 1046C384 1120 352 1210 350 1700L312 1700C314 1200 350 1112 402 1046Z"/>`
const finger = `
<path fill="${night}" d="M534 566C566 530 580 500 582 462L552 420L584 386L550 350L584 320L552 288L578 262C566 200 534 130 486 60C612 78 700 140 752 226C820 344 822 480 768 610C716 676 590 660 534 566Z"/>
<path fill="${red}" d="M562 566C592 530 606 500 610 460L580 420L612 388L578 352L612 320L580 290L604 264C596 204 572 150 538 100C626 122 692 172 732 240C790 344 794 474 744 598C700 646 612 630 562 566Z"/>
<path fill="${dark}" d="M744 598C700 646 612 630 562 566C640 590 706 548 728 450C746 370 742 300 720 220L732 240C790 344 794 474 744 598Z"/>
<path fill="${lit}" d="M600 156C664 186 700 250 706 330C710 400 694 456 660 500C680 400 676 300 640 226C628 200 614 178 600 156Z"/>
<path fill="${hot}" d="M640 200C676 236 692 286 692 340C692 374 688 400 680 424C686 344 676 268 640 200Z"/>
<path fill="${bone}" d="M604 264L580 290L612 320ZM612 320L578 352L612 388ZM612 388L580 420L610 460Z"/>
<path fill="${bone}" d="M538 100C560 106 580 114 600 124C592 138 580 148 566 154C558 134 548 116 538 100Z"/>
<circle cx="654" cy="566" r="34" fill="${deep}"/><circle cx="650" cy="560" r="20" fill="${hot}"/>`
const at = (body) => `<g transform="translate(1000 960) scale(1.2) translate(-500 -540)">${body}</g>`
await png('palm', 2000, 2000, at(palm))
await png('finger', 2000, 2000, at(finger))
// The contract: the license this repo really carries, with a line to sign on.
const words = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`
const head = (text, x, y, size) => { let at = 0, body = ''; const g = glyphs(800); for (const ch of text) { if (ch === ' ') { at += 260; continue } const [w, parts] = g[ch]; body += `<g transform="translate(${at} 0)">${parts.map(([ink, p]) => `<path fill="${ink === '#000' ? '#1c1413' : '#ebe0cc'}" d="M${p.map((q) => q.join(' ')).join('L')}Z"/>`).join('')}</g>`; at += w + 62 } return `<g transform="translate(${x} ${y}) scale(${size / 800})">${body}</g>` }
const type = (text, width, size) => sharp({ text: { text: `<span foreground="#3a2e2a">${text.replaceAll('"', '&quot;')}</span>`, font: `Source Code Pro ${size}`, fontfile: process.env.FONT, width, dpi: 72, spacing: 16, wrap: 'word', rgba: true } }).png().toBuffer()
let dots = ''
for (let x = 330; x < 1980; x += 27) dots += `<rect x="${x}" y="2248" width="15" height="7" fill="#3a2e2a"/>`
await sharp({ create: { width: 2200, height: 2850, channels: 3, background: '#ebe0cc' } }).composite([
  { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="2200" height="2850"><rect x="70" y="70" width="2060" height="2710" fill="none" stroke="#1c1413" stroke-width="7"/><rect x="92" y="92" width="2016" height="2666" fill="none" stroke="#1c1413" stroke-width="2.5"/>${head('MIT LICENSE', 200, 210, 250)}${dots}<path stroke="#3a2e2a" stroke-width="9" d="M232 2196L288 2256M288 2196L232 2256"/>${head('OPEN SOURCE. FREE.', 200, 2470, 110)}</svg>`) },
  { input: await type('Copyright (c) 2026 40verse', 1800, 40), left: 200, top: 540 },
  { input: await type(words, 1800, 36), left: 200, top: 640 },
]).png().toFile(`${out}/paper.png`)

// The signature, as points along the pen's path with the pressure at each.
const { getPoints } = { getPoints: (d) => { const n = d.match(/-?[\d.]+/g).map(Number), p = [[n[0], n[1]]]; for (let i = 2; i < n.length; i += 6) { const a = p.at(-1), [b, c, e] = [[n[i], n[i + 1]], [n[i + 2], n[i + 3]], [n[i + 4], n[i + 5]]]; for (let k = 1; k <= 24; k++) { const t = k / 24, u = 1 - t; p.push([0, 1].map((q) => u ** 3 * a[q] + 3 * u * u * t * b[q] + 3 * u * t * t * c[q] + t ** 3 * e[q])) } } return p } }
const strokes = ['M72 214C76 160 86 104 100 62', 'M70 84C96 34 196 30 186 86C178 126 124 142 92 134', 'M184 180C196 168 206 150 213 134C206 158 200 187 215 190C230 191 241 160 249 135C247 154 241 176 238 191C246 160 268 130 281 138C291 146 274 187 291 190C305 191 313 172 324 154C333 138 351 130 355 146C340 126 314 148 316 170C318 195 346 194 362 176C384 150 410 90 400 68C388 50 376 112 368 191C376 160 398 130 411 138C421 146 404 187 421 190C441 189 469 160 467 145C462 126 434 138 434 166C434 195 464 194 482 172C490 160 496 146 500 132C506 145 520 145 529 140C520 158 512 187 529 190C566 198 640 172 694 146C640 196 420 232 128 240', 'M219 108L221 106']
let list = ''
for (const [i, d] of strokes.entries()) {
  const p = i === 3 ? [[218, 109], [219, 108], [220, 107], [221, 106]] : getPoints(d)
  p.forEach(([x, y], k) => {
    const a = p[Math.max(k - 1, 0)], b = p[Math.min(k + 1, p.length - 1)], dy = (b[1] - a[1]) / (Math.hypot(b[0] - a[0], b[1] - a[1]) || 1)
    const end = Math.min(1, k / 6 + 0.45, i === 2 ? (p.length - 1 - k) / 26 + 0.12 : (p.length - 1 - k) / 8 + 0.4)
    // Heavier on the way down, thin on the way up, as a nib is.
    list += `${i} ${Math.round(x * 100)} ${Math.round(y * 100)} ${Math.round((3.3 + 2.1 * dy) * end * 100)}\n`
  })
}
writeFileSync(`${out}/sign.txt`, list)

// CRABHIVE's crab: 48 tiles, the light ones first. Every drop of blood in the last scene becomes one of them.
const light = '341.8 144.5 385.2 130.7 385.1 174.9 341.8 188.7|417.6 90.6 460.9 76.8 460.9 121.0 417.6 134.8|433.6 36.8 460.2 73.8 418.1 87.4 391.5 50.5|311.6 230.3 338.1 267.2 296.1 280.9 269.5 243.9|356.5 90.4 383.1 127.3 341.0 141.0 314.5 104.0|367.0 229.8 340.4 192.8 314.1 228.4 340.6 265.3|308.4 180.3 267.4 166.7 267.0 208.6 307.9 222.2|293.7 130.2 334.6 143.8 309.9 177.6 268.9 164.0|291.5 129.4 266.3 94.4 241.4 128.1 266.6 163.0|223.2 180.8 264.1 167.3 264.5 209.2 223.6 222.7|239.2 131.1 198.3 144.6 222.9 178.5 263.9 165.0|384.8 254.7 428.0 268.9 402.0 304.7 358.8 290.4|413.2 216.7 456.4 230.9 430.4 266.7 387.2 252.4|504.2 215.7 530.8 252.7 488.7 266.3 462.1 229.4|476.0 176.9 502.5 213.8 460.5 227.5 433.9 190.5|384.8 177.6 411.4 214.6 369.3 228.2 342.8 191.3|190.8 145.0 147.5 131.0 147.5 175.3 190.8 189.2|115.2 90.9 71.9 76.9 71.8 121.2 115.1 135.1|99.4 37.0 72.8 73.8 114.8 87.5 141.4 50.7|221.9 229.8 195.4 266.6 237.3 280.3 263.9 243.4|176.3 90.7 149.8 127.6 191.7 141.3 218.3 104.4|165.5 230.1 192.1 193.3 218.3 228.8 191.7 265.6|147.6 255.0 104.4 269.1 130.3 304.9 173.5 290.8|119.3 216.9 76.1 231.1 102.0 266.9 145.2 252.7|28.4 215.7 1.8 252.6 43.8 266.3 70.3 229.4|56.7 177.0 30.1 213.8 72.1 227.5 98.7 190.7|147.8 177.9 121.2 214.8 163.2 228.5 189.8 191.6'
const shade = '414.8 91.4 388.0 128.7 388.2 174.7 415.1 137.4|344.7 37.1 388.2 51.8 415.0 89.2 371.3 74.7|434.1 35.3 392.4 15.8 347.3 24.5 388.9 44.2|355.0 86.9 311.4 72.5 267.7 86.5 311.3 101.0|311.1 226.5 267.5 212.1 223.7 226.1 267.4 240.6|338.7 143.1 311.9 180.4 312.1 226.4 339.0 189.1|267.3 89.5 310.9 104.1 337.6 141.5 293.9 127.0|387.0 176.5 430.6 191.1 457.3 228.5 413.6 214.0|461.4 307.3 505.0 292.7 531.7 255.3 488.0 269.8|387.0 174.3 430.6 160.0 474.3 173.9 430.7 188.5|118.0 91.6 144.7 129.0 144.4 174.9 117.6 137.6|188.3 37.5 144.7 52.0 117.8 89.4 161.5 75.0|101.9 35.3 143.6 16.2 188.6 25.1 146.9 44.5|177.8 87.3 221.5 73.1 265.2 87.3 221.5 101.6|194.0 143.5 220.7 180.9 220.4 226.8 193.6 189.5|265.5 90.1 221.9 104.6 195.0 141.9 238.8 127.5|218.2 1.6 209.1 37.6 222.9 72.1 232.1 36.0|315.1 1.6 324.2 37.6 310.4 72.1 301.2 36.0|145.6 176.8 102.0 191.3 75.1 228.6 118.9 214.3|70.9 307.5 27.4 292.8 0.8 255.3 44.4 269.9|145.7 174.6 102.1 160.2 58.3 174.0 101.9 188.7'
writeFileSync(`${out}/crab.txt`, [light, shade].flatMap((list, kind) => list.split('|').map((q) => `${kind} ${q.split(' ').map((v) => Math.round(v * 10)).join(' ')}\n`)).join(''))
