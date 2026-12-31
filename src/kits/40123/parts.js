import { part, bar, box, mat, mesh, group, plate, print, label, pi, palette } from '../../model/tools.js'
import { Shape, ExtrudeGeometry, Vector2 } from 'three'

// 船首 -X、左舷 +Z、単位 mm。船底・甲板と金属の素材色を別々に管理する。
const colors = {
  sHull: ['オレンジ', 0xe65024, 'H14 / C59'],
  sKeel: ['B 艦底色', 0x632329, 'C29 + C30 少量'],
  sWhite: ['A 船体白', 0xf6f5ed, 'C1 + C30 少量'],
  sRed: ['レッド', 0xc72127, 'H3 / C3'],
  sBlack: ['セミグロスブラック', 0x1c1e24, 'C92'],
  sSteel: ['グレー FS36231', 0x656b72, 'C317'],
  sGreen: ['グリーン FS34227', 0x6d886c, 'C312'],
  sCanvas: ['明灰白色', 0xc7c9ba, 'H61 / C35'],
  sFlight: ['RLM66 ブラックグレー', 0x3b4046, 'C116'],
  sBlue: ['フタロシアニンブルー', 0x173658, 'C322'],
  sPort: ['左舷灯', 0xf41c1d, 'C3'],
  sStbd: ['右舷灯', 0x13a47b, 'C312'],
  sStern: ['船尾灯', 0xfff8d7, 'C1'],
  sLamp: ['白灯', 0xfff8d7, 'C1'],
  sGlass: ['クリアーブルー', 0x146081, 'H93 / C50', 0.24, 0.12],
  sInterior: ['ダックエッググリーン', 0xd8e6d9, 'H74 / C26'],
  sSilver: ['シルバー', 0xc8cbd1, 'H8 / C8', 0.64, 0.32],
  sPale: ['ライトグレー FS36495', 0xe3e1d9, 'C338'],
  sWood: ['タン', 0xb18b67, 'H27 / C44'],
  sFrame: ['ウッドブラウン', 0x743f2b, 'H37 / C43'],
  sBrass: ['エッチング', 0xe6b457, '', 0.69, 0.27],
  sGilt: ['金メッキ', 0xeaba7c, '', 0.84, 0.22],
  sStand: ['赤茶（作例色）', 0x7c2b1a, '', 0.24, 0.21],
}
export const paintRefs = new Map()
const lookup = new Map()
for (const [k, [name, hex, ref, metal = 0.13, rough = 0.41, alpha = 1]] of Object.entries(colors)) {
  palette[k] = [name, hex, metal, rough, alpha]
  if (ref) paintRefs.set(name, ref)
  if (k !== 'sBrass' && k !== 'sGilt') lookup.set(name, k)
}
export const side = (s) => (s > 0 ? '左舷' : '右舷')
export const up = (order, y = order * 6) => [order, 0, y, 0]
export const out = (order, z) => [order, 0, 0, z]
export function piece(step, code, name, move, build, marks = [], extra = {}) {
  const p = part(step, code, name, build)
  const etch = code.startsWith('MA'),
    metal = code[0] === 'F',
    glass = /^[VTSR]/.test(code)
  const mould = etch
    ? [0xe6b457, 0.69, 0.27, 1]
    : metal
      ? [0xeaba7c, 0.84, 0.22, 1]
      : glass
        ? [0xc6e6f7, 0.15, 0.2, 0.44]
        : code.startsWith('UB')
          ? [0x95958e, 0.67, 0.39, 1]
          : [0xeeeae4, 0, 0.47, 1]
  const paint = new Set()
  p.traverse((o) => {
    if (o.isMesh && lookup.has(o.material.name)) paint.add(lookup.get(o.material.name))
  })
  const note =
    etch && !paint.size
      ? '折り曲げて、金属の地色を生かします。'
      : metal
        ? '金メッキを生かします。'
        : paint.size
          ? ''
          : '素材のまま取り付けます。'
  Object.assign(p.userData, { move, marks, paints: [...paint], mould, note, ...extra })
  return p
}
export function rod(a, b, r, m = 'sWhite', r2 = r, n = 10) {
  return bar(a, b, r, m, r2, n)
}
export function post(x, y, z, h, r, m = 'sWhite', r2 = r, n = 14) {
  return bar([x, y, z], [x, y + h, z], r, m, r2, n)
}
export function pipe(pts, r, m = 'sWhite', n = 8) {
  for (let i = 1; i < pts.length; i++) rod(pts[i - 1], pts[i], r, m, r, n)
}
export function floor(poly, y, d, m) {
  const shape = new Shape(poly.map(([x, z]) => new Vector2(x, -z)))
  return mesh(new ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }), m, [0, y, 0], [-pi / 2, 0, 0])
}
export function transverse(poly, x, d, m) {
  group([x, 0, 0], [0, -pi / 2, 0], () => plate(poly, 0, d, m, 0))
}
export function panelText(text, base = 'decal', color = '#fffef4', bg, ratio = 4, font = 'sans-serif') {
  const h = 128,
    w = Math.round(h * ratio)
  return print(
    w,
    h,
    (ctx) => {
      if (bg) {
        ctx.fillStyle = bg
        ctx.fillRect(0, 0, w, h)
      }
      ctx.font = 'bold 115px ' + font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = color
      ctx.fillText(text, w / 2, 0.54 * h, w * 0.98)
    },
    base
  )
}
export function mark(m, n) {
  const decal = mat(m).clone()
  decal.userData.decalStep = n
  return decal
}
export function flag(x, y, z, n) {
  const m = print(144, 96, (c) => {
    c.fillStyle = '#fff'
    c.fillRect(0, 0, 144, 96)
    c.fillStyle = '#bc1026'
    c.beginPath()
    c.arc(72, 48, 29, 0, pi * 2)
    c.fill()
  })
  label([x + 1.52, y, z], 3, 2, mark(m, n))
}
export function rail(points, h = 2.7, spacing = 3.2, count = 3, sag = 0) {
  // エッチングの支柱間を分割し、鎖の区間だけ中央を下げる。
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const pieces = Math.max(1, Math.round(Math.hypot(...a.map((v, j) => v - b[j])) / spacing))
    const at = (t) => a.map((v, j) => v + ((b[j] - v) * t) / pieces)
    for (let j = 0; j < pieces; j++) {
      const [x, y, z] = at(j)
      post(x, y, z, h, 0.072, 'sBrass', 0.072, 6)
      if (!sag) continue
      for (let k = 1; k <= count; k++)
        pipe(
          [at(j), at(j + 0.5), at(j + 1)].map(([x, y, z], u) => [x, y + (h * k) / count - (u === 1 ? sag : 0), z]),
          0.052,
          'sBrass',
          5
        )
    }
    if (!sag)
      for (let k = 1; k <= count; k++) {
        rod([a[0], a[1] + (h * k) / count, a[2]], [b[0], b[1] + (h * k) / count, b[2]], 0.055, 'sBrass', 0.055, 6)
      }
  }
  post(...points.at(-1), h, 0.072, 'sBrass', 0.072, 6)
}
export function ladder(x, y, z, h, alongX = false, w = 1.1) {
  for (const t of [-1, 1])
    post(x + (alongX ? (t * w) / 2 : 0), y, z + (alongX ? 0 : (t * w) / 2), h, 0.061, 'sBrass', 0.061, 6)
  const n = Math.ceil(h / 0.91)
  for (let i = 0; i < n; i++)
    box([x, y + ((i + 0.45) * h) / n, z], alongX ? [w, 0.09, 0.08] : [0.08, 0.09, w], 'sBrass')
}
export function sheave(x, y, z, r = 0.6, m = 'sWhite') {
  for (const dz of [-0.22, 0.22]) rod([x, y, z + dz - 0.1], [x, y, z + dz + 0.1], r, m, r, 12)
  rod([x, y, z - 0.37], [x, y, z + 0.37], r * 0.64, 'sSteel')
}
export function winch(x, y, z, w = 3.3) {
  box([x, y + 0.21, z], [2.55, 0.42, w + 0.4], 'sGreen')
  rod([x, y + 1.19, z - w / 2], [x, y + 1.19, z + w / 2], 0.78, 'sGreen', 0.78, 16)
  for (const f of [-0.46, 0, 0.46]) {
    rod([x, y + 1.19, z + w * f - 0.095], [x, y + 1.19, z + w * f + 0.095], 1.02, 'sGreen', 1.02, 18)
    box([x, y + 0.94, z + w * f], [1.86, 1.08, 0.19], 'sGreen')
  }
  for (let i = -4; i <= 4; i++)
    if (i !== 0) rod([x, y + 1.19, z + w * i * 0.094], [x, y + 1.19, z + w * i * 0.094 + 0.08], 0.79, 'sSteel')
}
export function bollard(x, y, z, r = 0.42, m = 'sWhite') {
  post(x, y, z, r * 2.35, r, m)
  post(x, y + r * 2.35, z, r * 0.43, r * 1.34, m)
}
