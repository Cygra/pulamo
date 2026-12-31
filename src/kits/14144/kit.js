import { part, palette, disc, box, group, pi, bar, vec, ring, label, print } from '../../model/tools.js'

// 寸法は 1/12 での mm。前方は −X、乗車時の左は +Z。
export const front = [-64, 25],
  rear = [57.25, 26.25]
export const side = (s) => (s > 0 ? '左' : '右')
export const paintRefs = new Map()
for (const [key, name, ref, ...finish] of [
  ['wolf', 'アルミシルバー', 'TS-17 / LP-70', 0xd9dce3, 0.52, 0.24],
  ['alloy', 'シルバー', 'TS-30 / LP-11', 0xbec2cb, 0.72, 0.3],
  ['cbGrey', 'セミグロスブラック＋メタリックブラック', 'LP-5 : LP-40 = 1 : 1', 0x373942, 0.47, 0.36],
  ['cbSpark', 'スパークリングシルバー', 'LP-48', 0xdfe0e1, 0.76, 0.28],
  ['cbLight', 'ライトガンメタル', 'LP-20', 0x7e7d7a, 0.61, 0.32],
  ['cbClear', 'フラットクリヤー', 'LP-23', 0xfffdfa, 0.15, 0.28, 0.77],
  ['cbTyre', 'ラバーブラック', 'XF-85', 0x19191c, 0.02, 0.65],
  ['cbAmber', 'クリヤーオレンジ', 'X-26', 0xff7304, 0.2, 0.24],
  ['cbChrome', 'メッキ', '', 0xeef1f7, 0.95, 0.12],
  ['cbTail', 'クリヤーレッド成形', '', 0xc00710, 0.34, 0.2, 0.9],
  ['cbLens', '透明成形', '', 0xd7e7fa, 0.23, 0.14, 0.33],
  ['cbReflect', 'リフレクター', '', 0xeffaff, 0.79, 0.22],
  ['cbSeat', 'シート表皮', 'TS-29 / LP-5', 0x25252b, 0.09, 0.56],
  ['cbInk', '銘板', '', 0x37373a, 0.48, 0.38],
  ['cbPale', 'フラットホワイト', 'LP-4', 0xf7f5ed, 0.01, 0.55],
  ['cbDisk', '研磨面', 'LP-48', 0xd3d5d8, 0.65, 0.37],
]) {
  palette[key] = [name, ...finish]
  if (ref) paintRefs.set(name, ref)
}
for (const [key, ref] of Object.entries({ black: 'TS-14 / LP-1 / X-1', satin: 'TS-29 / LP-5 / X-18', silver: 'X-11' }))
  paintRefs.set(palette[key][0], ref)
const plastics = {
  A: [0xb5b6b9, 0.34, 0.37, 1],
  B: [0xb1afaa, 0.18, 0.4, 1],
  E: [0xeef1f7, 0.95, 0.12, 1],
  F: [0xbae2ff, 0.11, 0.17, 0.44],
  H: [0xc00710, 0.34, 0.2, 0.9],
  T: [0x19191c, 0, 0.67, 1],
  P: [0x323236, 0, 0.46, 1],
  S: [0x737277, 0.8, 0.25, 1],
  R: [0x919194, 0.8, 0.3, 1],
  V: [0x24242a, 0, 0.46, 1],
}
export function piece(step, code, name, paints, move, fn, marks = [], attrs = {}) {
  const p = part(step, code, name, fn)
  const note =
    {
      E: 'メッキ仕上げ。接着面のメッキを落とします。',
      F: '透明度を保って取り付けます。',
      H: '赤い成形色を生かします。',
      S: '付属の金具を使います。',
      V: '黒いビニールパイプを切り出します。',
      T: 'ゴムのまま使用します。',
    }[code[0]] || '成形のまま取り付けます。'
  Object.assign(p.userData, {
    move,
    marks,
    paints: paints ? paints.split(' ') : [],
    note: paints ? '' : note,
    mould: plastics[code[0]] || [0x25252a, 0, 0.42, 1],
    ...attrs,
  })
  return p
}
export function hex(x, y, z, r = 0.54, m = 'silver') {
  disc(x, y, z, r * 1.3, 0.18, 'steel', 14)
  disc(x, y, z, r, 0.37, m, 6)
}
export function hardware(step, code, name, a, b, r, move, kind = 'screw') {
  return piece(step, code, name, '', move, () => {
    const n = vec(b).sub(vec(a)).normalize()
    const along = (t) => vec(b).addScaledVector(n, t).toArray()
    const m = kind === 'screw' ? 'steel' : 'cbLight'
    bar(a, b, r, m, r, 16)
    bar(b, along(0.22), r * 1.78, m, r * 1.7)
    bar(along(0.22), along(0.38), r * 1.7, m, r * 1.4)
    if (kind === 'screw')
      group(along(0.39), [0, 0, 0], (g) => {
        g.quaternion.setFromUnitVectors(vec([0, 0, 1]), n)
        for (const angle of [0, pi / 2]) box([0, 0, 0], [r * 2.2, r * 0.43, 0.035], 'flat', 0, [0, 0, angle])
      })
  })
}
export function mark(p, w, h, text, ry = 0, rz = 0, rx = 0, color = '#eee', bg = '') {
  label(
    p,
    w,
    h,
    print(384, 96, (c, W, H) => {
      if (bg) {
        c.fillStyle = bg
        c.fillRect(0, 0, W, H)
      }
      c.font = '900 90px Arial, sans-serif'
      c.fillStyle = color
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.fillText(text, W / 2, H * 0.56, W - 4)
    }),
    ry,
    rz,
    rx
  )
}
export function ribs(x, y, z, n, r, t, m) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * pi) / n
    hex(x + Math.cos(a) * r, y + Math.sin(a) * r, z, t, m)
  }
}
export function band(x, y, z, r, m) {
  ring(x, y, z, r, 0.13, m, [0, 0, 0], 42)
}
export {
  bar,
  box,
  bush,
  disc,
  group,
  hub,
  label,
  lathe,
  mat,
  mesh,
  mid,
  patch,
  pi,
  plate,
  print,
  ring,
  sides,
  spline,
  tau,
  tube,
  vec,
} from '../../model/tools.js'
