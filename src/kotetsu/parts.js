import { part, box, bar, plate, group, palette, mat, pi, sides, tau, ring, label, print } from '../model/tools.js'

// キット寸法 (mm)。前方 -X、上 +Y、左 +Z。塗料番号と表示用の反射材質は分けて管理する。
Object.assign(palette, {
  wood: ['キャブ成形色', 0xb88469, 0, 0.5],
  brown: ['レッドブラウン', 0x653429, 0.29, 0.22],
  lacquer: ['クリアー（上塗り）', 0xe7f2f5, 0.1, 0.14],
  scarlet: ['レッド', 0xd02b1b, 0.24, 0.29],
  pink: ['ピンク', 0xf5849d, 0.45, 0.19],
  green: ['メタリックグリーン', 0x167a54, 0.55, 0.2],
  stop: ['クリアーレッド', 0xce1013, 0.28, 0.19],
  orange: ['クリアーオレンジ', 0xf76805, 0.35, 0.18],
  lemon: ['クリアーイエロー', 0xffcc08, 0.34, 0.23],
  chrome: ['メッキ', 0xdbe3f1, 0.92, 0.15],
  bright: ['シルバー', 0xbac4cf, 0.79, 0.26],
  stripe: ['デカール', 0xfff6df, 0.14, 0.26],
  pane: ['窓ガラス', 0x445563, 0.15, 0.1, 0.49],
  bulb: ['レンズ', 0xffebe3, 0.62, 0.16],
})
export const paintRefs = new Map(
  Object.entries({
    white: 'H1 / C1',
    scarlet: 'H3 / C3',
    bright: 'H8 / C8',
    gold: 'H9 / C9',
    flat: 'H12 / C33',
    pink: 'H19 / C63',
    lacquer: 'H30 / C46',
    brown: 'H47 / C41',
    green: 'H89 / C77',
    stop: 'H90 / C47',
    lemon: 'H91 / C48',
    orange: 'H92 / C49',
    satin: 'C92',
  }).map(([key, ref]) => [palette[key][0], ref])
)
export const side = (s) => (s > 0 ? '左' : '右')
export const chrome = 'メッキを生かします。'
export const coat = 'brown lacquer'
export const wheelX = [-158, -86, 115, 156]
export const radius = 16.3
export const exhaustX = -117
export const exhaustY = 110
export const exhaustZ = 32
const moulds = {
  red: [0xba3326, 0, 0.46, 1],
  wood: [0xb88469, 0, 0.5, 1],
  white: [0xf0ede7, 0, 0.45, 1],
  black: [0x414249, 0, 0.5, 1],
  clear: [0xaad7ef, 0.12, 0.1, 0.45],
  metal: [0xd6ddeb, 0.93, 0.16, 1],
  rubber: [0x222126, 0, 0.7, 1],
  orange: [0xff7e11, 0.18, 0.21, 1],
}
function sprue(code) {
  if (code === 'T-N1') return 'metal'
  if (/^(I\d|T\d|WH)/.test(code)) return 'red'
  if (code === 'CAB' || code === 'BED') return 'wood'
  if (/^(K2N|FU-C|PC)/.test(code)) return 'white'
  if (/^(FU-W|WB-D5|GKM[78]|F#N51|BEZ)/.test(code)) return 'clear'
  if (/^(A\d|RUB|TY)/.test(code)) return 'black'
  if (code.startsWith('ML')) return 'orange'
  return 'metal'
}
// move: [順番, X, Y, Z] は取り付け前の位置から完成位置までの差。0 は治具側。
export function piece(step, code, name, paint, move, build, extra = {}) {
  const p = part(step, code, name, build)
  const stock = sprue(code)
  const paints = paint ? paint.split(' ') : []
  const note = paints.length
    ? ''
    : stock === 'metal'
      ? chrome
      : stock === 'clear'
        ? '透明のまま組み込みます。'
        : '成形色のまま組み込みます。'
  Object.assign(p.userData, { move, paints, note, mould: moulds[stock], ...extra })
  return p
}
export function slab(x0, x1, y0, y1, z0, z1, m, r = 0) {
  if (x1 <= x0 || y1 <= y0 || z1 <= z0) throw new Error('寸法を確認 ' + [x0, x1, y0, y1, z0, z1])
  return box([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], m, r)
}
export function rod(points, r, m, n = 12) {
  for (let i = 1; i < points.length; i++) bar(points[i - 1], points[i], r, m, r, n)
}
export function facePlate(points, x, d, m, holes = []) {
  group([x, 0, 0], [0, -pi / 2, 0], () => plate(points, 0, d, m, 0, holes))
}
export function xDisc(x, y, z, r, d, m, n = 32) {
  bar([x - d / 2, y, z], [x + d / 2, y, z], r, m, r, n)
}
export function lens(x, y, z, r, sign, m) {
  xDisc(x, y, z, r, 0.68, 'chrome')
  ring(x + sign * 0.36, y, z, r * 0.86, r * 0.095, 'chrome', [0, pi / 2, 0], 32)
  xDisc(x + sign * 0.42, y, z, r * 0.77, 0.41, m)
  for (let i = -2; i <= 2; i++) box([x + sign * 0.635, y + i * 0.27 * r, z], [0.06, 0.064, 1.04 * r], m)
}
// 先に作った部品に、後の工程で貼るデカールを個別の材質で記録する。
export function decal(source, step) {
  const m = mat(source).clone()
  m.userData.decalStep = step
  return m
}
export function signFace(x, y, z, w, h, text, step, dir = -1, type = 'sign') {
  const m = print(640, 192, (c, W, H) => {
    const plate = type === 'plate'
    const bg = c.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#142b60')
    bg.addColorStop(1, '#147949')
    c.fillStyle = plate ? '#f5f5da' : type === 'black' ? '#19171e' : bg
    c.fillRect(0, 0, W, H)
    c.lineWidth = 8
    c.strokeStyle = plate ? '#305147' : '#f9ebcb'
    c.strokeRect(6, 6, W - 12, H - 12)
    c.fillStyle = plate ? '#183c32' : '#fffcec'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = 'bold 128px serif'
    if (plate) {
      c.font = 'bold 65px sans-serif'
      c.fillText('滋 賀  11', W / 2, 48)
      c.font = 'bold 108px sans-serif'
      c.fillText(text, W / 2, 134, 580)
    } else if (text === '虎鐵') {
      c.fillText('虎　　　　 鐵', 320, 97, 570)
      c.fillStyle = '#922a17'
      c.beginPath()
      c.ellipse(320, 105, 118, 52, 0, 0, tau)
      c.fill()
      c.fillStyle = '#ffedcb'
      c.font = 'bold 45px serif'
      c.fillText('義理人情', 320, 105)
    } else c.fillText(text, W / 2, 99, 578)
  })
  label([x, y, z], w, h, decal(m, step), (dir * pi) / 2)
}
export function lightBox(step, suffix, x, y, z, move, backMove, mark, text, wide = false, dir = -1) {
  const w = wide ? 27 : 14,
    h = wide ? 7 : 4.3
  piece(step, wide ? 'AL52' : 'AL54', 'アンドン裏板 ' + suffix, '', backMove, () => {
    box([x - dir * 1.57, y, z], [0.4, h - 0.2, w - 0.2], 'chrome', 0.14)
  })
  piece(
    step,
    wide ? 'AL51' : 'AL53',
    'アンドン ' + suffix,
    '',
    move,
    () => {
      box([x, y, z], [2.6, h, w], 'chrome', 0.45)
      signFace(x + dir * 1.32, y, z, w - 0.8, h - 0.68, text, step === 18 ? 19 : step, dir)
    },
    { marks: [mark], lamp: 'sign' }
  )
}
export function marker(step, letter, name, p, move, shape = [2.2, 1.44, 1.12], round = false) {
  piece(
    step,
    'ML-' + letter,
    'マーカーランプ ' + name,
    '',
    move,
    () => {
      box(p, shape, 'orange', round ? 0.62 : 0.2)
    },
    { lamp: 'marker', note: 'オレンジの成形色。' }
  )
}
export { sides }
