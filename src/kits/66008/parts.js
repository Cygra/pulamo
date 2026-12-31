import { ExtrudeGeometry, Path, Shape, Vector2, SphereGeometry } from 'three'
import { bar, box, mesh, label, palette, print, pi, part } from '../../model/tools.js'

// WM08の説明書の塗料番号。透明部品の枠、反射板、座面は同じ色でも光沢を分ける。
const colors = {
  wh: ['ホワイト', 0xf3f5f7, 0.16, 0.32, 'H1 / C1'],
  bl: ['ブルー', 0x1349a3, 0.34, 0.27, 'H5 / C5'],
  gm: ['ジャーマングレー', 0x3a3c41, 0.23, 0.4, 'H32 / C40'],
  bk: ['セミグロスブラック', 0x202126, 0.26, 0.36, 'C92'],
  si: ['シルバー', 0xc1c7cc, 0.79, 0.23, 'H8 / C8'],
  br: ['ブレーキキャリパー', 0xab936b, 0.72, 0.29, 'C8 50% + C9 50%'],
  ex: ['焼鉄色とシルバー', 0x857d76, 0.72, 0.35, 'C8 50% + C61 50%'],
  tr: ['クリアーレッド', 0xd01719, 0.31, 0.18, 'H90 / C47'],
  to: ['クリアーオレンジ', 0xff7513, 0.3, 0.18, 'H92 / C49'],
  ty: ['クリアーイエロー', 0xfacd2d, 0.3, 0.18, 'H91 / C48'],
  tg: ['クリアーブルーとグリーン', 0x079e98, 0.23, 0.21, 'C50 50% + C138 50%'],
  sky: ['ライトブルー', 0x82afec, 0.23, 0.4, 'C323'],
  int: ['ライトエアクラフトグレー', 0xc9c9c5, 0.08, 0.52, 'C332'],
  sh: ['グレーバイオレット', 0x74777b, 0.1, 0.53, 'H69 / C37'],
  st: ['シートの青灰色', 0x94a7c4, 0.05, 0.65, 'C72 70% + C1 30% + C3 極少量'],
  su: ['上着の灰色', 0xadafb2, 0, 0.75, 'C1 60% + C37 40%'],
  pa: ['グレー FS36081', 0x434549, 0, 0.78, 'C301'],
  sk: ['薄茶色', 0xd69c70, 0, 0.66, 'H44 / C51'],
  blk: ['ブラック', 0x121417, 0.19, 0.25, 'H2 / C2'],
  sm: ['スモークグレー', 0x68757e, 0.18, 0.14, 'H95 / C101', 0.47],
  lens: ['透明レンズ', 0xe2efff, 0.49, 0.16],
  glass: ['窓ガラス', 0x9db7c8, 0.2, 0.09, '', 0.26],
  mold: ['成形色（グレー）', 0x696c72, 0.07, 0.44],
  rope: ['黒い糸', 0x1c1f21, 0, 0.78],
}
export const paintRefs = new Map()
for (const [k, [name, c, m, r, ref, a = 1]] of Object.entries(colors)) {
  palette['gr_' + k] = [name, c, m, r, a]
  if (ref) paintRefs.set(name, ref)
}
const col = (k) => (typeof k === 'string' && colors[k] ? 'gr_' + k : k)
const stock = {
  white: [0xefeff0, 0, 0.5, 1],
  black: [0x282a2e, 0, 0.52, 1],
  blue: [0x254999, 0, 0.51, 1],
  gray: [0x66686c, 0, 0.49, 1],
  clear: [0xd1e9f2, 0.12, 0.11, 0.39],
  metal: [0xaaa9aa, 0.78, 0.32, 1],
  rubber: [0x1c1c21, 0, 0.71, 1],
}
export const side = (s) => (s > 0 ? '左' : '右')
export const axleX = [-22, -22 + 2750 / 35]
export const cornerX = [-51, 88]
export function make(step, code, name, paint, move, fn, marks = [], extra = {}) {
  const p = part(step, code, name, fn)
  const material =
    code === 'T134' || code === 'UB2'
      ? 'rubber'
      : code === 'UB1'
        ? 'metal'
        : /^PC|^[DEJK]/.test(code)
          ? 'black'
          : /^[TU]/.test(code)
            ? 'clear'
            : /^[ABCW]/.test(code)
              ? 'white'
              : /^[QRS]/.test(code)
                ? 'blue'
                : 'gray'
  const paints = paint ? paint.split(' ').map(col) : []
  Object.assign(p.userData, {
    move,
    marks,
    paints,
    mould: stock[material],
    note: paints.length
      ? ''
      : code === 'UB2'
        ? '付属の黒い糸を使います。'
        : code === 'UB1'
          ? '金属ねじを使います。'
          : code === 'T134'
            ? 'ゴム製のタイヤです。'
            : '成形色を生かします。',
    ...extra,
  })
  return p
}
export const block = (p, s, m, r = 0, rot) => box(p, s, col(m), r, rot)
export function slab(x1, x2, y1, y2, z1, z2, m, r = 0) {
  if (x2 <= x1 || y2 <= y1 || z1 === z2) throw new Error('寸法 ' + [x1, x2, y1, y2, z1, z2])
  block([(x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2], [x2 - x1, y2 - y1, Math.abs(z2 - z1)], m, r)
}
export function pin(a, b, r, m, r2 = r, n = 16) {
  return bar(a, b, r, col(m), r2, n)
}
export const along = (x0, x1, y, z, r, m, n = 20) => pin([x0, y, z], [x1, y, z], r, m, r, n)
export const across = (x, y, z0, z1, r, m, n = 20) => pin([x, y, z0], [x, y, z1], r, m, r, n)
export const up = (x, y0, y1, z, r, m, n = 20) => pin([x, y0, z], [x, y1, z], r, m, r, n)
export function wire(points, r, m, n = 10) {
  for (let i = 1; i < points.length; i++) pin(points[i - 1], points[i], r, m, r, n)
}
export function oval(p, s, m) {
  const o = mesh(new SphereGeometry(1, 18, 12), col(m), p)
  o.scale.set(...s)
  return o
}
export function panel(points, z, d, m, holes = [], bevel = 0) {
  const path = (arr) => arr.map((p) => new Vector2(...p))
  const shape = new Shape(path(points))
  for (const pts of holes) shape.holes.push(new Path(path(pts)))
  return mesh(
    new ExtrudeGeometry(shape, {
      depth: d,
      bevelEnabled: !!bevel,
      bevelSegments: 2,
      bevelSize: bevel,
      bevelThickness: bevel,
    }),
    col(m),
    [0, 0, z - d / 2]
  )
}
export function rect(x0, x1, y0, y1, r = 0) {
  if (!r)
    return [
      [x0, y0],
      [x1, y0],
      [x1, y1],
      [x0, y1],
    ]
  const corners = [
    [x1 - r, y1 - r],
    [x0 + r, y1 - r],
    [x0 + r, y0 + r],
    [x1 - r, y0 + r],
  ]
  return corners.flatMap(([x, y], i) =>
    Array.from({ length: 5 }, (_, j) => [
      x + r * Math.cos(((4 * i + j) * pi) / 8),
      y + r * Math.sin(((4 * i + j) * pi) / 8),
    ])
  )
}
export function round(x, y, r, n = 24) {
  return Array.from({ length: n }, (_, i) => [x + r * Math.cos((i * pi * 2) / n), y + r * Math.sin((i * pi * 2) / n)])
}
export function notice(p, w, h, kind = 'caution', ry = 0, rz = 0, rx = 0) {
  const material = print(384, 128, (c, W, H) => {
    const fill = (ink, x, y, w, h) => {
      c.fillStyle = ink
      c.fillRect(x, y, w, h)
    }
    function line(text, size, x, y, w, ink, style = 'bold') {
      c.fillStyle = ink
      c.font = style + ' ' + size + 'px Arial,sans-serif'
      c.fillText(text, x, y, w)
    }
    if (kind === 'crevo') {
      c.textAlign = 'center'
      c.lineJoin = 'round'
      c.lineWidth = 11
      c.strokeStyle = '#121720'
      for (const [text, sz, y, w] of [
        ['CREVO', 96, 79, 360],
        ['mini  G4', 46, 120, 244],
      ]) {
        c.font = 'italic 900 ' + sz + 'px Arial,sans-serif'
        c.strokeText(text, 192, y, w)
        c.fillStyle = '#ffffff'
        c.fillText(text, 192, y, w)
      }
    } else if (kind === 'TADANO' || kind === 'TADANO-W') {
      const ink = kind === 'TADANO' ? '#12181b' : '#fff'
      c.fillStyle = '#0076b5'
      c.beginPath()
      c.moveTo(4, 8)
      c.lineTo(80, 8)
      c.lineTo(4, 108)
      c.fill()
      c.fillStyle = ink
      c.beginPath()
      c.moveTo(18, 119)
      c.lineTo(98, 8)
      c.lineTo(122, 8)
      c.lineTo(122, 68)
      c.lineTo(100, 68)
      c.lineTo(100, 119)
      c.fill()
      line('TADANO', 88, 145, 94, 232, ink, '900')
    } else if (kind === 'safety') {
      fill('#ffd23b', 0, 0, W, H)
      c.fillStyle = '#df282c'
      for (let i = -1; i < 4; i++) {
        c.beginPath()
        c.moveTo(i * 160, 128)
        c.lineTo(i * 160 + 80, 128)
        c.lineTo(i * 160 + 155, 0)
        c.lineTo(i * 160 + 75, 0)
        c.fill()
      }
    } else if (kind === 'gauge' || kind === 'lcd') {
      fill('#131722', 0, 0, W, H)
      fill(kind === 'gauge' ? '#272b2e' : '#5183be', 7, 6, 370, 116)
      line(kind === 'gauge' ? '40   80   120' : '13.0t      5.5m', 42, 20, 52, 342, '#eef1e8')
      for (let i = 0; i < 18; i++) fill(i % 5 ? '#dcdedc' : '#ee5930', 20 + i * 19, 68, 9, i % 3 === 0 ? 36 : 21)
    } else {
      fill('#f4f5f3', 0, 0, W, H)
      fill('#e09b13', 0, 0, W, 19)
      line(kind === 'capacity' ? '22.5m / 0.29t' : '⚠   CAUTION', 46, 9, 69, 355, '#231d18')
      line(kind === 'capacity' ? '25.9m / 0.24t' : 'TADANO   GR-130NL', 31, 10, 112, 350, '#24272a')
    }
  })
  return label(p, w, h, material, ry, rz, rx)
}
export { col }
