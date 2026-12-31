import { bar, part, pi, disc, tube, patch, mesh, print, label, palette } from '../../model/tools.js'
import { ExtrudeGeometry, Shape, Path, Vector2 } from 'three'
export * from '../../model/tools.js'
export { lr, rod, winding, lights, turn } from '../bike/bench.js'
import { refs } from '../bike/bench.js'

Object.assign(palette, {
  xlWhite: ['シャスタホワイト', 0xf8f7f5, 0.14, 0.32],
  xlChain: ['チェーンの混色', 0x85878c, 0.73, 0.29],
  xlSpring: ['リヤスプリングの赤', 0xb81419, 0.31, 0.32],
  xlRed: ['シートレッド', 0xd52126, 0.07, 0.48],
  xlField: ['ゼッケンの青', 0x074ba5, 0.09, 0.28],
  xlStrap: ['シートベルト', 0xb2171d, 0.12, 0.47],
  xlBlue: ['フォークブーツのブルー', 0x123c95, 0.13, 0.45],
  xlPipe: ['カッパー', 0x967168, 0.66, 0.3],
  xlGrey: ['グランプリホワイト', 0xc8c9c6, 0.13, 0.49],
  xlBrake: ['メタルブラック', 0x353940, 0.69, 0.24],
  xlPlate: ['シルバー', 0xbfc3c9, 0.71, 0.28],
  xlGold: ['焼鉄色（遮熱板）', 0xb39a73, 0.61, 0.34],
  xlPearl: ['成形色（白）', 0xeceae8, 0, 0.5],
  xlCoal: ['成形色（黒）', 0x292a2e, 0, 0.54],
  xlAsh: ['成形色（グレー）', 0x898b8d, 0, 0.56],
})
export const paintRefs = refs({
  xlChain: 'C8 50% + C28 50%',
  xlSpring: '完成見本の色に合わせた赤',
  bikeChrome: 'D1 のメッキを残す',
  mirror: 'MC039 メタルインレット',
  xlWhite: 'H1 / C1',
  xlRed: 'C79 80% + C4 20% + C30 少量',
  xlBlue: 'C65',
  xlPipe: 'H10 / C10',
  xlGrey: 'C69',
  xlBrake: 'H28 / C28',
  xlPlate: 'H8 / C8',
  xlGold: 'H76 / C61',
  flat: 'H12 / C33',
  satin: 'C92',
  red: 'H3 / C3',
  black: 'H2 / C2',
  signal: 'H92 / C49',
  brake: 'H90 / C47',
  rotor: 'H8 / C8',
})
const stock = (code) =>
  code === 'D1'
    ? 'bikeChrome'
    : code.startsWith('UB')
      ? 'steel'
      : code.startsWith('UA2')
        ? 'xlPearl'
        : code.startsWith('UA')
          ? 'xlCoal'
          : /^[AB]/.test(code)
            ? 'xlPearl'
            : /^[NQ]/.test(code)
              ? 'xlRed'
              : /^[VX]/.test(code)
                ? 'clear'
                : /^[C]/.test(code)
                  ? 'xlCoal'
                  : /^[T]/.test(code)
                    ? 'rubber'
                    : 'xlAsh'
export const ground = 0.06
export function finish(parts) {
  for (const p of parts) {
    const d = p.userData
    // ブロックタイヤの丸めで残った 0.06 mm を除き、接地面を Y=0 に置く。
    d.center.y -= ground
    if (d.source) d.source[1] -= ground
    for (const m of p.children) m.geometry.translate(0, -ground, 0)
    for (const m of p.children)
      if (m.material.name === palette.xlField[0]) {
        m.material = m.material.clone()
        m.material.userData.decalStep = d.step
      }
    const raw = palette[stock(d.code)]
    d.mould = [...raw.slice(1, 4), raw[4] ?? 1]
    if (d.paints == null)
      d.paints = d.code.startsWith('T')
        ? []
        : d.code.startsWith('J')
          ? ['rotor']
          : ['S2', 'S4'].includes(d.code)
            ? ['xlPlate', 'satin']
            : ['xlPlate']
    if (!d.paints.length)
      d.note = d.code.startsWith('T')
        ? 'ゴムタイヤは無塗装です。'
        : d.code.startsWith('UA')
          ? 'ビニールパイプを指定の長さに切ります。'
          : d.code.startsWith('UB')
            ? '金属ねじを使います。'
            : '成形色を生かします。'
  }
}
export function add(n, id, name, paint, move, draw, marks = [], extra = {}) {
  const p = part(n, id, name, draw)
  Object.assign(p.userData, { paints: paint ? paint.split(' ') : [], marks, move, ...extra })
  return p
}
export const front = { x: -61.28, y: 28.74, w: 3.31, z: 4.79, front: true, brakeR: 10.08 }
export const rear = { x: front.x + 1430 / 12, y: 27.47, w: 4.86, z: 5.27, front: false, brakeR: 9.12 }
export const slope = Math.tan(((26 + 50 / 60) * pi) / 180)
export const forkX = (y) => -58.18 + (y - front.y) * slope
export function pipe(id, n, mm, name, move, pts, m = 'satin') {
  const white = id === 'R'
  add(
    n,
    (white ? 'UA2' : 'UA1') + id,
    name + ' ' + mm + ' mm',
    '',
    move,
    () => tube(pts, white ? 0.23 : 0.31, white ? 'xlWhite' : m, 48, 8),
    [],
    { lengthMM: mm }
  )
}
export function line(pts, r, m, n = 12) {
  for (let i = 1; i < pts.length; i++) bar(pts[i - 1], pts[i], r, m, r, n)
}
export function disk(x, y, z, s, r = 0.49) {
  disc(x, y, z, r * 1.31, 0.28, 'steel', 16)
  disc(x, y, z + s * 0.22, r, 0.35, 'xlPlate', 6)
}
export function slot(pts, holes, z, d, m) {
  const path = (p) => p.map((v) => new Vector2(...v))
  const shape = new Shape(path(pts))
  for (const h of holes) shape.holes.push(new Path(path(h)))
  mesh(new ExtrudeGeometry(shape, { depth: d, bevelEnabled: false }), m, [0, 0, z - d / 2])
}
export function stamp(p, w, h, text, s = 1, angle = 0, ink = '#191920') {
  const m = print(512, 160, (c, W, H) => {
    c.font = '900 140px Arial,sans-serif'
    c.textAlign = 'center'
    c.fillStyle = ink
    if (text === 'PRO-LINK') {
      c.strokeStyle = '#8b0b0e'
      c.lineWidth = 11
      c.strokeText(text, 256, 131, 498)
    }
    c.fillText(text, 256, 131, 498)
  })
  label(p, w, h, m, s < 0 ? pi : 0, s * angle)
}
export function flex(points, w, m, r = 0.22) {
  // 各断面は前後位置・高さ・半幅の順。フェンダーの薄肉に沿って側面を閉じる。
  const sample = (u, v, d) => {
    const f = u * (points.length - 1),
      i = Math.min(points.length - 2, Math.floor(f)),
      t = f - i
    const data = points[i].map((x, j) => x + (points[i + 1][j] - x) * t)
    const [x, y, k] = data,
      a = v * 2 - 1
    return [x, y - r * a * a - d * w, k * a]
  }
  for (const j of [0, 1]) {
    patch(points.length - 1, 16, (u, v) => sample(u, v, j), m)
    patch(points.length - 1, 1, (u, v) => sample(u, j, v), m)
    patch(1, 16, (u, v) => sample(j, v, u), m)
  }
}
