import { Matrix4 } from 'three'
import { visibleAt } from './steps.js'

// 取付済みを原点とする剛体姿勢 [前後, 上下, 左右, Z 軸回転(rad)]。
// 組み上げたユニットを運ぶ際は、全構成品で同じ座標系・回転中心を使う。
const zero = [0, 0, 0, 0]
const head = 'C2 C12 E7 E8 B9'
const fork = (t) => [211 * t, 448 * t, 0]
const rearCowl = 'A4 A5 A6'
const sideKey = ({ code, center }) =>
  ['D1', 'B9', 'E1', 'B14', 'S5', 'V45'].includes(code) ? code + (center.z > 0 ? '+' : '-') : code
const move = (keys, points, pivot = [0, 0], end = zero) => ({
  keys: keys.split(' '),
  points: [...points, end].map(([x, y, z, r = 0]) => [x, y, z, r]),
  pivot,
  seconds: points.length === 1 ? 0.68 : points.length * 0.37 + 0.34,
})
const shift = (keys, ...points) => move(keys, points)
const bank = (key, p) => move(key, [p], [0, 0], [0, 97, 0])
const stages = {
  1: [
    shift('C13', [0, 0, 112]),
    shift('C14', [0, 0, -112]),
    shift('C1', [-96, 0, 0]),
    shift('C5', [134, 0, 0]),
    shift('D3', [-187, 0, 0]),
    shift('E9', [-207, 0, 0]),
    bank('C12', [-110, 97, 0]),
    bank('C2', [110, 97, 0]),
    bank('E8', [0, 185, 98]),
    bank('E7', [0, 185, -98]),
    bank('B9+', [0, 249, 176]),
    bank('B9-', [0, 249, -176]),
    shift('V45', [-187, 0, 0]),
  ],
  2: [
    shift(head, [0, 97, 0]),
    shift('D13', [0, 177, 0]),
    shift('B15', [127, 0, 0]),
    shift('B16', [127, 0, 0]),
    shift('D4', [-111, 0, 0]),
    shift('D19', [-115, 0, 0]),
    shift('D8', [0, 0, -201], [0, 0, -93]),
    shift('E5', [0, -32, 169], [0, 0, 64]),
    shift('B5', [0, -104, 0]),
    shift('V45+', [0, 82, 242], [0, 0, 103]),
    shift('V45-', [0, 82, -242], [0, 0, -103]),
  ],
  3: [
    shift('B13', [-110, 0, 0]),
    shift('B11', [0, 0, -96]),
    shift('B10', [0, 0, 92]),
    shift('B7', [0, 0, 179]),
    shift('B12', [0, 0, -179]),
    shift('D15', [0, 0, 292]),
    shift('D16', [0, 0, -292]),
  ],
  4: [
    move(
      'engine',
      [
        [-112, -191, 0, -0.28],
        [-42, -96, 0, -0.19],
        [-12, -28, 0, -0.085],
        [0, -9, 0, -0.035],
      ],
      [-153, 409]
    ),
    shift('V55', [0, 20, -169], [0, 0, -81]),
    shift('B19', [0, -69, 165], [0, 0, 68]),
  ],
  5: [shift('TR', [0, 0, 151]), shift('D6', [0, 0, -113]), shift('D21', [0, 0, 213])],
  6: [
    shift('D9', [0, 75, 62], [0, 0, 62]),
    shift('D10', [0, 75, -62], [0, 0, -62]),
    shift('D2', [0, 140, 118], [0, 0, 118]),
    shift('E6', [0, 0, -207]),
    shift('E13', [0, 0, 211]),
    shift('S20', [0, 0, 343]),
  ],
  7: [
    move(
      'swing',
      [
        [218, -132, 0, -0.24],
        [90, -55, 0, -0.16],
        [26, -17, 0, -0.08],
        [8, 0, 0, -0.03],
      ],
      [229, 390]
    ),
    shift('B14+', [0, 0, 189]),
    shift('B14-', [0, 0, -189]),
    shift('C4', [-158, 32, 0], [-63, 0, 0]),
  ],
  8: [
    shift('C10', [0, 0, -61]),
    shift('C8', [0, 0, 61]),
    shift('C7', [0, 0, 84]),
    shift('C9', [0, 0, -84]),
    shift('E1', [119, 28.36, 0]),
  ],
  9: [
    move(
      'B18',
      [
        [0, -171, 0, -0.28],
        [0, -66, 0, -0.11],
        [0, -18, 0, 0],
      ],
      [51, 128]
    ),
    shift('C11', [-134, -61, -212], [-11, -16, -158], [-24, -13, -89], [-15, -5, -55], [0, -3, -23]),
    shift('B6', [0, -203, 0], [0, -80, 0]),
    move(
      'C10 C7 E1+',
      [
        [129, -46, 166, -0.15],
        [79, 1, 68, -0.08],
        [47, 11.2, 0],
      ],
      [137, 151]
    ),
    move(
      'C8 C9 E1-',
      [
        [129, -46, -166, -0.15],
        [79, 1, -68, -0.08],
        [47, 11.2, 0],
      ],
      [137, 151]
    ),
  ],
  10: [
    shift('A9', [0, -109, 0]),
    shift('A10', [0, -109, 0]),
    shift('C3', [0, 101, 0]),
    shift('F4', [142, 0, -24]),
    shift('F5', [142, 0, 24]),
    shift('F7', [130, 0, 0]),
    shift('D20', [113, -56, 0]),
  ],
  11: [
    move(
      'B8 F4 F5 C3 F7 D20',
      [
        [101, 202, 0, -0.27],
        [25, 105, 0, -0.16],
        [0, 53, 0, -0.07],
        [0, 17, 0],
      ],
      [484, 410]
    ),
    move(
      'A7 A9 A10',
      [
        [-38, 200, 0, 0.17],
        [-14, 107, 0, 0.08],
        [0, 42, 0],
      ],
      [-170, 538]
    ),
    shift('E2', [0, 319, 0]),
    shift('D1+', [0, 0, 138]),
    shift('D14', [0, 0, 265]),
  ],
  12: [
    shift('A1', [0, -163, 0]),
    shift('E12', [-122, 0, 0]),
    shift('F6', [-232, 0, 0]),
    shift('A2', [-151, -69, 0], [-70, 0, 0]),
    shift('F3', [-40, 0, 141]),
    shift('F1', [-40, 0, -141]),
    shift('F2', [0, 142, 0]),
    shift('B4', [0, 70, 163]),
    shift('B3', [0, 70, -163]),
    shift('A6', [0, 0, 154]),
    shift('A5', [0, 0, -154]),
  ],
  13: [
    move(
      rearCowl,
      [
        [102, 204, 0, -0.22],
        [27, 119, 0, -0.11],
        [0, 59, 0],
      ],
      [399, 441]
    ),
    shift('E11', [0, 67, 149], [0, 0, 80]),
    shift('E10', [0, 67, -149], [0, 0, -80]),
    shift('B2', [0, 246, 0]),
    shift('D1-', [0, 0, -128]),
    shift('D5', [0, 0, -247]),
  ],
  14: [
    move(
      'frontCowl',
      [
        [-316, 136, 0, 0.19],
        [-151, 65, 0, 0.11],
        [-64, 21, 0, 0.05],
        [-28, 0, 0],
      ],
      [-250, 553]
    ),
    shift('S5+', [0, 0, 175]),
    shift('S5-', [0, 0, -175]),
    move(
      'C6',
      [
        [-25, 205, 0, 0.15],
        [-16, 112, 0, 0.075],
        [0, 51, 0],
      ],
      [125, 470]
    ),
  ],
  15: [
    shift('TF', [0, 0, -102]),
    shift('D11', [0, 0, 72]),
    shift('D22', [0, 0, -169]),
    shift('D23', [0, 0, 152]),
    shift('A8', [0, 124, 0]),
    shift('A3', [0, 235, 0]),
    move(
      'E3',
      [
        [0, 0, 221, 0.32],
        [0, 0, 84, 0.28],
        [0, 0, 26, 0.14],
      ],
      [-335, 366]
    ),
    move(
      'E4',
      [
        [0, 0, -221, 0.32],
        [0, 0, -84, 0.28],
        [0, 0, -26, 0.14],
      ],
      [-335, 366]
    ),
    shift('D17', fork(0.41)),
    shift('V65', [0, 0, 322]),
    shift('V45', [0, 0, -322]),
    shift('S20', [0, 0, 450]),
  ],
  16: [
    move('fork', [[-202, -316, 0, -0.19], [-129, -242, 0, -0.075], fork(-0.36), fork(-0.15)], [-268, 506]),
    shift('D18', fork(0.232)),
    shift('S20', fork(0.622)),
    shift('B1', [180, 232, 0], [85, 93, 0], [57, 0, 0]),
  ],
}

function matches(d, number, keys) {
  if (d.step === number) return keys.includes(d.code) || keys.includes(sideKey(d))
  if (number === 2) return keys.includes('C12') && keys.includes(d.code)
  if (number === 4) return d.step < 3 && keys.includes('engine')
  if (number === 7) return [5, 6].includes(d.step) && keys.includes('swing')
  if (number === 9) return d.step === 8 && keys.includes(sideKey(d))
  if (number === 11) return d.step === 10 && keys.includes(d.code)
  if (number === 13) return d.step === 12 && keys.includes(d.code)
  if (number === 14) return d.step === 12 && !rearCowl.split(' ').includes(d.code) && keys.includes('frontCowl')
  return number === 16 && d.step === 15 && keys.includes('fork')
}
export function plan(parts, number) {
  const visible = parts.filter((p) => visibleAt(p.userData, number))
  let time = 0
  return stages[number].map(({ keys, pivot, points, seconds }) => {
    const group = visible.filter((p) => matches(p.userData, number, keys))
    const start = time
    time += seconds
    // 曲がり角を通るときに、距離の短い区間で急加速しないよう区間長を積算。
    const lengths = [0]
    for (let i = 1; i < points.length; i++) {
      const [x, y, z, angle] = points[i].map((v, k) => v - points[i - 1][k])
      lengths.push(lengths.at(-1) + Math.hypot(x, y, z, angle * 200))
    }
    return { parts: group, pivot, points, start, seconds, lengths }
  })
}
export function matrix([x, y, z, r], [cx, cy], m = new Matrix4()) {
  const c = Math.cos(r),
    s = Math.sin(r)
  return m.makeRotationZ(r).setPosition(x + cx * (1 - c) + cy * s, y + cy * (1 - c) - cx * s, z)
}
export function interpolate(a, b, f) {
  return a.map((x, i) => x + (b[i] - x) * f)
}
export function applyPlan(moves, progress) {
  const m = new Matrix4()
  const placed = new Set()
  const time = progress * (moves.at(-1).start + moves.at(-1).seconds)
  for (const { parts, pivot, points, start, seconds, lengths } of moves) {
    const t = Math.min(1, Math.max(0, (time - start) / seconds))
    const distance = lengths.at(-1) * t * t * (3 - 2 * t)
    let j = 0
    while (j < points.length - 2 && distance > lengths[j + 1]) j++
    const portion = (distance - lengths[j]) / (lengths[j + 1] - lengths[j])
    matrix(interpolate(points[j], points[j + 1], portion), pivot, m)
    for (const p of parts) {
      if (t === 0 && placed.has(p)) continue
      m.decompose(p.position, p.quaternion, p.scale)
      placed.add(p)
    }
  }
}
export const duration = (number) =>
  Math.max(
    3.8,
    stages[number].reduce((total, m) => total + m.seconds, 0)
  )
